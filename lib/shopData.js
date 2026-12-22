import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from './firebase';

/* ---------------- Products ---------------- */

/**
 * Fetch the product catalog from Firestore (`products` collection).
 * Document shape mirrors data/products.js, plus stock tracking fields:
 *   { id, name, category, sport, price, oldPrice?, rating, reviews, image, badge?,
 *     description, stock?, costPrice? }
 * Returns null when Firebase is not configured, the collection is empty, or the
 * request fails — callers fall back to the local catalog in data/products.js.
 */
export async function fetchProducts() {
  if (!isFirebaseConfigured || !db) return null;
  try {
    const snap = await getDocs(collection(db, 'products'));
    if (snap.empty) return null;

    const list = snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: typeof data.id !== 'undefined' ? data.id : d.id,
        stock: typeof data.stock === 'number' ? data.stock : undefined,
        costPrice: typeof data.costPrice === 'number' ? data.costPrice : 0,
        images:
          Array.isArray(data.images) && data.images.length > 0
            ? data.images
            : data.image
              ? [data.image]
              : [],
      };
    });

    list.sort((a, b) => {
      const na = Number(a.id);
      const nb = Number(b.id);
      if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
      return String(a.id).localeCompare(String(b.id));
    });

    return list.length > 0 ? list : null;
  } catch (err) {
    console.warn('[shopData] fetchProducts failed, using local catalog:', err);
    return null;
  }
}

/* ---------------- Orders ---------------- */

/**
 * Save a placed order to Firestore as `orders/{orderNumber}` and record a
 * "sell" stock movement per item (decrementing stock when the product doc
 * already tracks it). Card fields are never passed in by callers.
 * Returns the order number, or null when Firebase is not configured.
 */
export async function saveOrder(order) {
  if (!isFirebaseConfigured || !db) return null;
  await setDoc(doc(db, 'orders', order.orderNumber), {
    ...order,
    status: order.status || 'placed',
    createdAt: serverTimestamp(),
  });

  // Best-effort stock deduction + sell ledger (never blocks the customer).
  // Combo lines deduct every component; BOGO lines ship paid qty + free units.
  const deductSell = async (productId, productName, shipQty, rate, amount) => {
    const productRef = doc(db, 'products', String(productId));
    const snap = await getDoc(productRef);
    if (snap.exists() && typeof snap.data().stock === 'number') {
      await updateDoc(productRef, { stock: increment(-shipQty) });
    }
    await addDoc(collection(db, 'stockMovements'), {
      type: 'sell',
      productId,
      productName,
      qty: shipQty,
      rate,
      amount,
      orderNumber: order.orderNumber,
      createdAt: serverTimestamp(),
    });
  };

  for (const item of order.items || []) {
    try {
      if (Array.isArray(item.comboItems) && item.comboItems.length > 0) {
        for (const comp of item.comboItems) {
          const compQty = (Number(comp.qty) || 0) * (item.qty || 0);
          if (compQty <= 0) continue;
          await deductSell(
            comp.productId,
            comp.name,
            compQty,
            comp.price || 0,
            compQty * (comp.price || 0)
          );
        }
      } else {
        const buy = Number(item.bogoBuyQty) || 0;
        const get = Number(item.bogoGetQty) || 0;
        const freeUnits = buy > 0 && get > 0 ? Math.floor((item.qty || 0) / buy) * get : 0;
        await deductSell(item.id, item.name, item.qty + freeUnits, item.price, item.price * item.qty);
      }
    } catch (err) {
      console.warn('[shopData] stock sell movement failed:', err);
    }
  }
  return order.orderNumber;
}

export async function fetchAllOrders() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchOrdersForUser(uid, email) {
  if (!isFirebaseConfigured || !db || !uid) return [];
  // No orderBy in the query (avoids needing a composite index); sorted in code below.
  const byUid = query(collection(db, 'orders'), where('customerUid', '==', uid));
  const snap = await getDocs(byUid);
  const orders = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  // Guest-then-logged-in orders may only carry the email; merge those in too.
  if (email) {
    const byEmail = await getDocs(
      query(collection(db, 'orders'), where('email', '==', email))
    );
    const seen = new Set(orders.map((o) => o.id));
    byEmail.docs.forEach((d) => {
      if (!seen.has(d.id)) orders.push({ id: d.id, ...d.data() });
    });
  }
  orders.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
  return orders;
}

export async function updateOrderStatus(orderNumber, status) {
  await updateDoc(doc(db, 'orders', orderNumber), { status });
}

/* ---------------- Approval requests (manager -> owner) ----------------
 * Request doc shape:
 *   { type: 'create'|'update'|'delete'|'buy',
 *     productId?, product?, buy?, summary, before?,
 *     requestedBy, requestedByEmail, status: 'pending'|'approved'|'rejected',
 *     createdAt, reviewedBy?, reviewedAt?, reviewNote? }
 * Manager actions on catalog/stock create a request; nothing goes live until
 * the owner approves, at which point applyRequest() writes to `products`.
 */

export async function createRequest(request) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  const refDoc = await addDoc(collection(db, 'requests'), {
    ...request,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

const byCreatedDesc = (a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0);

export async function fetchRequests({ pendingOnly = false } = {}) {
  if (!isFirebaseConfigured || !db) return [];
  const constraints = pendingOnly ? [where('status', '==', 'pending')] : [];
  const snap = await getDocs(query(collection(db, 'requests'), ...constraints));
  return snap.docs.map((d) => ({ docId: d.id, ...d.data() })).sort(byCreatedDesc);
}

export async function fetchMyRequests(uid) {
  if (!isFirebaseConfigured || !db || !uid) return [];
  const snap = await getDocs(
    query(collection(db, 'requests'), where('requestedBy', '==', uid))
  );
  return snap.docs.map((d) => ({ docId: d.id, ...d.data() })).sort(byCreatedDesc);
}

/** Apply an approved request to the live catalog. Owner-only in the UI; rules enforce it. */
export async function applyRequest(request, reviewerEmail) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');

  if (request.type === 'create') {
    const product = { ...request.product };
    await setDoc(doc(db, 'products', String(product.id)), product, { merge: true });
  } else if (request.type === 'update') {
    // Apply stock as a DELTA from what the manager saw when editing, so a buy
    // approved in the meantime is not overwritten by the stale absolute value.
    const { stock: payloadStock, ...rest } = { ...request.product };
    await setDoc(doc(db, 'products', String(rest.id)), rest, { merge: true });
    const beforeStock = typeof request.before?.stock === 'number' ? request.before.stock : 0;
    const stockDelta = (typeof payloadStock === 'number' ? payloadStock : beforeStock) - beforeStock;
    if (stockDelta !== 0) {
      await updateDoc(doc(db, 'products', String(rest.id)), { stock: increment(stockDelta) });
    }
  } else if (request.type === 'delete') {
    await deleteDoc(doc(db, 'products', String(request.productId)));
  } else if (request.type === 'buy') {
    const { productId, qty, costPrice, supplier, date } = request.buy;
    await updateDoc(doc(db, 'products', String(productId)), {
      stock: increment(qty),
      costPrice,
    });
    await addDoc(collection(db, 'stockMovements'), {
      type: 'buy',
      productId,
      productName: request.summaryProductName || '',
      qty,
      rate: costPrice,
      amount: qty * costPrice,
      supplier: supplier || '',
      date: date || '',
      requestId: request.docId || '',
      createdAt: serverTimestamp(),
    });
  } else {
    throw new Error(`Unknown request type: ${request.type}`);
  }

  await updateDoc(doc(db, 'requests', request.docId), {
    status: 'approved',
    reviewedBy: reviewerEmail || '',
    reviewedAt: serverTimestamp(),
  });
}

export async function rejectRequest(request, reviewerEmail) {
  await updateDoc(doc(db, 'requests', request.docId), {
    status: 'rejected',
    reviewedBy: reviewerEmail || '',
    reviewedAt: serverTimestamp(),
  });
}

/* ---------------- Direct catalog writes (owner mode) ---------------- */

export async function saveProductDirect(product) {
  await setDoc(doc(db, 'products', String(product.id)), product, { merge: true });
}

export async function deleteProductDirect(productId) {
  await deleteDoc(doc(db, 'products', String(productId)));
}

export async function recordBuyDirect(buy, productName) {
  await updateDoc(doc(db, 'products', String(buy.productId)), {
    stock: increment(buy.qty),
    costPrice: buy.costPrice,
  });
  await addDoc(collection(db, 'stockMovements'), {
    type: 'buy',
    productId: buy.productId,
    productName: productName || '',
    qty: buy.qty,
    rate: buy.costPrice,
    amount: buy.qty * buy.costPrice,
    supplier: buy.supplier || '',
    date: buy.date || '',
    requestId: 'direct',
    createdAt: serverTimestamp(),
  });
}

/* ---------------- Stock movements & users ---------------- */

export async function fetchStockMovements() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(query(collection(db, 'stockMovements'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchUsers() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs
    .map((d) => ({ uid: d.id, ...d.data() }))
    .sort((a, b) => String(a.email || '').localeCompare(String(b.email || '')));
}

export async function setUserRole(uid, role) {
  await updateDoc(doc(db, 'users', uid), { role });
}

/* ---------------- Daily sales reports (manager -> owner) ---------------- */

export function dateKeyOf(value) {
  const d = value?.toDate?.() || (value instanceof Date ? value : value ? new Date(value) : null);
  if (!d || Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function todayKey() {
  return dateKeyOf(new Date());
}

/**
 * Submit (or update today's still-pending) daily sales report.
 * One pending report per manager per date: resubmitting edits that doc.
 */
export async function submitDailySale(report) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  const snap = await getDocs(query(collection(db, 'dailySales'), where('date', '==', report.date)));
  const mine = snap.docs
    .map((d) => ({ docId: d.id, ...d.data() }))
    .find((d) => d.status === 'pending' && d.submittedBy === report.submittedBy);

  if (mine) {
    await updateDoc(doc(db, 'dailySales', mine.docId), {
      totalSale: report.totalSale,
      systemTotal: report.systemTotal,
      manualTotal: report.manualTotal ?? 0,
      entries: report.entries || [],
      saleIds: report.saleIds || [],
      note: report.note || '',
      submittedByEmail: report.submittedByEmail,
      updatedAt: serverTimestamp(),
    });
    return mine.docId;
  }

  const refDoc = await addDoc(collection(db, 'dailySales'), {
    ...report,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function fetchDailySales() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, 'dailySales'));
  return snap.docs
    .map((d) => ({ docId: d.id, ...d.data() }))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || byCreatedDesc(a, b));
}

export async function reviewDailySale(reportOrId, status, reviewerEmail) {
  const docId = typeof reportOrId === 'string' ? reportOrId : reportOrId.docId;
  const report = typeof reportOrId === 'string' ? null : reportOrId;

  // Day-batch flow: the report references individual sale docs (saleIds).
  // Approval makes them real sales (stock + customer + ledger); rejection unlocks them.
  if (report && Array.isArray(report.saleIds) && report.saleIds.length > 0) {
    for (const saleId of report.saleIds) {
      try {
        const saleRef = doc(db, 'sales', saleId);
        const snap = await getDoc(saleRef);
        if (!snap.exists()) continue;
        const sale = snap.data();
        if (status === 'approved') {
          const refCode = `SALE-${sale.date || report.date || ''}-${String(saleId).slice(0, 6).toUpperCase()}`;
          await applySaleStock(sale.items, refCode, 1);
          await adjustCustomer(sale, saleTotalOf(sale), 1);
          await updateDoc(saleRef, { status: 'approved', reviewedBy: reviewerEmail || '' });
        } else {
          await updateDoc(saleRef, { status: 'rejected', reviewedBy: reviewerEmail || '' });
        }
      } catch (err) {
        console.warn('[shopData] daily batch sale review failed:', err);
      }
    }
  } else if (status === 'approved' && report && Array.isArray(report.entries)) {
    // Legacy per-product entry reports: deduct stock and log sell movements.
    // Online quantities already deducted stock at order time, so not again here.
    for (const entry of report.entries) {
      if (!(entry.qtyManual > 0)) continue;
      try {
        const productRef = doc(db, 'products', String(entry.productId));
        const snap = await getDoc(productRef);
        if (snap.exists() && typeof snap.data().stock === 'number') {
          await updateDoc(productRef, { stock: increment(-entry.qtyManual) });
        }
        await addDoc(collection(db, 'stockMovements'), {
          type: 'sell',
          productId: entry.productId,
          productName: entry.name || '',
          qty: entry.qtyManual,
          rate: entry.rateManual ?? entry.price ?? 0,
          amount: entry.amountManual ?? entry.qtyManual * (entry.rateManual ?? entry.price ?? 0),
          orderNumber: `DAILY-${report.date || ''}`,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('[shopData] daily-sale stock deduction failed:', err);
      }
    }
  }

  await updateDoc(doc(db, 'dailySales', docId), {
    status,
    reviewedBy: reviewerEmail || '',
    reviewedAt: serverTimestamp(),
  });
}

/* ---------------- Manual sales & customers (manager portal) ----------------
 * A manual sale is an individual offline/cash sale entered by the manager:
 *   { date, buyerName, phone, email, items: [{productId, name, qty, price}],
 *     total, note, soldBy, soldByEmail, createdAt }
 * Day-batch flow: sales are stored 'unsubmitted' first; when the manager submits
 * the day and the owner approves, stock deducts and customer totals update then.
 * Customer records are managed only from the manager portal.
 */

export function normalizePhone(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length === 10) digits = `91${digits}`;
  return digits;
}

export async function fetchManualSales() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(query(collection(db, 'sales'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ docId: d.id, ...d.data() }));
}

async function applySaleStock(items, saleRef, sign = 1) {
  for (const item of items || []) {
    try {
      const productRef = doc(db, 'products', String(item.productId));
      const snap = await getDoc(productRef);
      if (snap.exists() && typeof snap.data().stock === 'number') {
        await updateDoc(productRef, { stock: increment(sign * item.qty) });
      }
      await addDoc(collection(db, 'stockMovements'), {
        type: 'sell',
        productId: item.productId,
        productName: item.name,
        qty: sign * item.qty,
        rate: item.price,
        amount: sign * item.qty * item.price,
        orderNumber: saleRef,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('[shopData] manual sale stock movement failed:', err);
    }
  }
}

async function adjustCustomer(saleLike, total, sign) {
  try {
    const phoneKey = normalizePhone(saleLike.phone);
    if (!phoneKey) return;
    const customerRef = doc(db, 'customers', phoneKey);
    const existing = await getDoc(customerRef);
    if (!existing.exists()) {
      if (sign < 0) return; // nothing to reverse
      await setDoc(customerRef, {
        name: saleLike.buyerName,
        phone: phoneKey,
        email: saleLike.email || '',
        totalSpent: total,
        purchaseCount: 1,
        lastPurchaseAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }
    const fields = {
      totalSpent: increment(sign * total),
      purchaseCount: increment(sign * 1),
      updatedAt: serverTimestamp(),
    };
    if (sign > 0) {
      fields.name = saleLike.buyerName || existing.data().name || '';
      fields.email = saleLike.email || existing.data().email || '';
      fields.lastPurchaseAt = serverTimestamp();
    }
    await updateDoc(customerRef, fields);
  } catch (err) {
    console.warn('[shopData] customer adjust failed:', err);
  }
}

const saleTotalOf = (sale) =>
  typeof sale?.total === 'number'
    ? sale.total
    : (sale?.items || []).reduce((s, i) => s + i.qty * i.price, 0);

/**
 * Day-batch flow: a new sale is stored as 'unsubmitted' with NO stock/customer
 * impact yet. It becomes a real sale only when the owner approves the day batch
 * (see reviewDailySale), which deducts stock and updates customer totals then.
 * Legacy sales saved before this flow have no status and DID deduct immediately;
 * update/delete below reverses those (status undefined / 'approved').
 */
export async function saveManualSale(sale) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  const total = (sale.items || []).reduce((sum, i) => sum + i.qty * i.price, 0);

  const refDoc = await addDoc(collection(db, 'sales'), {
    ...sale,
    total,
    status: 'unsubmitted',
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function markSalesSubmitted(saleIds) {
  await Promise.all(
    (saleIds || []).map((id) => updateDoc(doc(db, 'sales', id), { status: 'submitted' }))
  );
}

const isLegacyAppliedSale = (sale) => !sale?.status || sale.status === 'approved';

/** Correct a mistaken manual sale. Unsubmitted/rejected sales just update the doc;
 *  legacy already-applied sales get their stock/customer impact reversed + re-applied. */
export async function updateManualSale(saleId, oldSale, newSale) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  const newTotal = (newSale.items || []).reduce((sum, i) => sum + i.qty * i.price, 0);

  if (isLegacyAppliedSale(oldSale)) {
    const oldRef = `SALE-${oldSale.date || ''}-${String(saleId).slice(0, 6).toUpperCase()}-REV`;
    await applySaleStock(oldSale.items, oldRef, -1);
    await adjustCustomer(oldSale, saleTotalOf(oldSale), -1);
    const newRef = `SALE-${newSale.date || ''}-${String(saleId).slice(0, 6).toUpperCase()}`;
    await applySaleStock(newSale.items, newRef, 1);
    await adjustCustomer(newSale, newTotal, 1);
  }

  await updateDoc(doc(db, 'sales', saleId), {
    ...newSale,
    total: newTotal,
    status: 'unsubmitted',
    updatedAt: serverTimestamp(),
  });
}

/** Delete a manual sale. Unsubmitted/rejected sales simply disappear;
 *  legacy already-applied sales first restore stock and customer totals. */
export async function deleteManualSale(sale) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  if (isLegacyAppliedSale(sale)) {
    const saleRef = `SALE-${sale.date || ''}-${String(sale.docId).slice(0, 6).toUpperCase()}-REV`;
    await applySaleStock(sale.items, saleRef, -1);
    await adjustCustomer(sale, saleTotalOf(sale), -1);
  }
  await deleteDoc(doc(db, 'sales', sale.docId));
}

export async function fetchCustomers() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, 'customers'));
  return snap.docs.map((d) => ({ docId: d.id, ...d.data() }));
}

export async function saveCustomer(docId, data) {
  await setDoc(
    doc(db, 'customers', docId),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function updateCustomer(docId, data) {
  await updateDoc(doc(db, 'customers', docId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/* ---------------- Storage ---------------- */

/**
 * Upload a product image to Firebase Storage and return its public download URL.
 * @param {File|Blob} file
 * @param {string} path e.g. "products/track-pants.webp"
 */
export async function uploadProductImage(file, path) {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured. Fill in .env.local first.');
  }
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}
