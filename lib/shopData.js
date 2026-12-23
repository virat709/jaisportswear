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
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from './firebase';
import { bogoFreeUnits } from '../utils/pricing';

/* ---------------- Products ---------------- */

/**
 * Fetch the product catalog from Firestore (`products` collection).
 * Document shape mirrors data/products.js, plus stock tracking fields:
 *   { id, name, category, sport, price, oldPrice?, rating, reviews, image, badge?,
 *     description, stock?, costPrice? }
 * Returns null when Firebase is not configured, the collection is empty, or the
 * request fails — callers fall back to the local catalog in data/products.js.
 */
export async function fetchProducts(options = {}) {
  const includePrivate = Boolean(options.includePrivate);
  if (!isFirebaseConfigured || !db) return null;
  try {
    const snap = await getDocs(collection(db, 'products'));
    if (snap.empty) return null;

    // Wholesale cost prices live in productsPrivate (staff-only). The public
    // catalog strips them; staff callers opt in to merge them back.
    let privateCosts = null;
    if (includePrivate) {
      try {
        const privSnap = await getDocs(collection(db, 'productsPrivate'));
        privateCosts = new Map(privSnap.docs.map((d) => [String(d.id), d.data().costPrice]));
      } catch (err) {
        console.warn('[shopData] could not fetch private costs:', err);
      }
    }

    const list = snap.docs.map((d) => {
      const { costPrice: _legacyCost, ...data } = d.data();
      const id = typeof data.id !== 'undefined' ? data.id : d.id;
      return {
        ...data,
        id,
        stock: typeof data.stock === 'number' ? data.stock : undefined,
        costPrice: privateCosts?.get(String(d.id)) ?? (includePrivate ? _legacyCost : 0) ?? 0,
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
    // Normalized so guest orders later match the signed-in account email in My Orders.
    email: typeof order.email === 'string' ? order.email.trim().toLowerCase() : order.email,
    status: order.status || 'placed',
    createdAt: serverTimestamp(),
  });

  await applyOrderStock(order.items, order.orderNumber, 1);
  return order.orderNumber;
}

/**
 * Apply (sign=1) or reverse (sign=-1) an order's stock impact + sell ledger.
 * Combo lines move every component; BOGO ships paid qty + free units.
 */
async function applyOrderStock(items, refCode, sign = 1) {
  const move = async (productId, productName, shipQty, rate, amount) => {
    const productRef = doc(db, 'products', String(productId));
    const snap = await getDoc(productRef);
    if (snap.exists() && typeof snap.data().stock === 'number') {
      await updateDoc(productRef, { stock: increment(-sign * shipQty) });
    }
    await addDoc(collection(db, 'stockMovements'), {
      type: 'sell',
      productId,
      productName,
      qty: sign * shipQty,
      rate,
      amount: sign * amount,
      orderNumber: refCode,
      createdAt: serverTimestamp(),
    });
  };

  for (const item of items || []) {
    try {
      if (Array.isArray(item.comboItems) && item.comboItems.length > 0) {
        for (const comp of item.comboItems) {
          const compQty = (Number(comp.qty) || 0) * (item.qty || 0);
          if (compQty <= 0) continue;
          await move(comp.productId, comp.name, compQty, comp.price || 0, compQty * (comp.price || 0));
        }
      } else {
        const freeUnits = bogoFreeUnits(item, item.qty || 0);
        await move(item.id, item.name, item.qty + freeUnits, item.price, item.price * item.qty);
      }
    } catch (err) {
      console.warn('[shopData] order stock movement failed:', err);
    }
  }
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
  const orderRef = doc(db, 'orders', orderNumber);
  const snap = await getDoc(orderRef);
  if (!snap.exists()) throw new Error('Order not found.');
  const previous = snap.data().status || 'placed';
  await updateDoc(orderRef, { status });
  // Keep inventory honest: cancelling restores stock, un-cancelling re-deducts.
  if (status === 'cancelled' && previous !== 'cancelled') {
    await applyOrderStock(snap.data().items, `${orderNumber}-REV`, -1);
  } else if (previous === 'cancelled' && status !== 'cancelled') {
    await applyOrderStock(snap.data().items, orderNumber, 1);
  }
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

  // Transactional + exactly-once: claim the pending request and apply its
  // effects atomically, so double-clicks/retries cannot apply it twice.
  const requestRef = doc(db, 'requests', request.docId);
  await runTransaction(db, async (tx) => {
    const reqSnap = await tx.get(requestRef);
    if (!reqSnap.exists() || reqSnap.data().status !== 'pending') {
      throw new Error('This request has already been reviewed.');
    }

    if (request.type === 'create') {
      const { costPrice, ...product } = { ...request.product };
      const productRef = doc(db, 'products', String(product.id));
      tx.set(productRef, { ...product, stockTracked: (product.stock || 0) > 0 || (costPrice || 0) > 0 }, { merge: true });
      if (typeof costPrice === 'number') {
        tx.set(doc(db, 'productsPrivate', String(product.id)), { costPrice }, { merge: true });
      }
    } else if (request.type === 'update') {
      // Stock applies as a DELTA from what the manager saw when editing, so a buy
      // approved in the meantime is not overwritten by the stale absolute value.
      // Cost price is written to productsPrivate, never the public catalog doc.
      const { stock: payloadStock, costPrice, ...rest } = { ...request.product };
      const productRef = doc(db, 'products', String(rest.id));
      const prodSnap = await tx.get(productRef);
      if (!prodSnap.exists()) throw new Error('This product no longer exists.');
      const beforeStock = typeof request.before?.stock === 'number' ? request.before.stock : 0;
      const stockDelta = (typeof payloadStock === 'number' ? payloadStock : beforeStock) - beforeStock;
      const currentStock = typeof prodSnap.data().stock === 'number' ? prodSnap.data().stock : 0;
      const fields = {
        ...rest,
        stockTracked:
          (typeof payloadStock === 'number' ? payloadStock : 0) > 0 ||
          (costPrice || 0) > 0 ||
          currentStock + stockDelta > 0 ||
          prodSnap.data().stockTracked === true,
      };
      if (stockDelta !== 0) fields.stock = currentStock + stockDelta;
      tx.set(productRef, fields, { merge: true });
      if (typeof costPrice === 'number') {
        tx.set(doc(db, 'productsPrivate', String(rest.id)), { costPrice }, { merge: true });
      }
    } else if (request.type === 'delete') {
      tx.delete(doc(db, 'products', String(request.productId)));
      tx.delete(doc(db, 'productsPrivate', String(request.productId)));
    } else if (request.type === 'buy') {
      const { productId, qty, costPrice, supplier, date } = request.buy;
      const productRef = doc(db, 'products', String(productId));
      const prodSnap = await tx.get(productRef);
      if (!prodSnap.exists()) throw new Error('This product no longer exists.');
      const currentStock = typeof prodSnap.data().stock === 'number' ? prodSnap.data().stock : 0;
      tx.update(productRef, { stock: currentStock + qty, stockTracked: true });
      tx.set(doc(db, 'productsPrivate', String(productId)), { costPrice }, { merge: true });
      const moveRef = doc(db, 'stockMovements', `buy-${request.docId}`);
      tx.set(moveRef, {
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

    tx.update(requestRef, {
      status: 'approved',
      reviewedBy: reviewerEmail || '',
      reviewedAt: serverTimestamp(),
    });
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
  const { costPrice, ...rest } = product;
  await setDoc(
    doc(db, 'products', String(product.id)),
    { ...rest, stockTracked: (rest.stock || 0) > 0 || (costPrice || 0) > 0 },
    { merge: true }
  );
  if (typeof costPrice === 'number') {
    await setDoc(doc(db, 'productsPrivate', String(product.id)), { costPrice }, { merge: true });
  }
}

export async function deleteProductDirect(productId) {
  await deleteDoc(doc(db, 'products', String(productId)));
  await deleteDoc(doc(db, 'productsPrivate', String(productId)));
}

export async function recordBuyDirect(buy, productName) {
  await updateDoc(doc(db, 'products', String(buy.productId)), {
    stock: increment(buy.qty),
    stockTracked: true,
  });
  await setDoc(doc(db, 'productsPrivate', String(buy.productId)), { costPrice: buy.costPrice }, { merge: true });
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
  const reportRef = doc(db, 'dailySales', docId);

  // Transactional + exactly-once: claim the pending report and apply all sale
  // effects atomically — retries/double-clicks cannot deduct stock twice.
  await runTransaction(db, async (tx) => {
    const repSnap = await tx.get(reportRef);
    if (!repSnap.exists() || repSnap.data().status !== 'pending') {
      throw new Error('This daily report has already been reviewed.');
    }
    const fresh = repSnap.data();
    const saleIds = Array.isArray(fresh.saleIds) ? [...new Set(fresh.saleIds)] : [];

    if (saleIds.length > 0) {
      // Day-batch flow: approval makes each submitted sale real
      // (stock + customer + ledger); rejection unlocks them for fixing.
      const sales = [];
      for (const saleId of saleIds) {
        const saleRef = doc(db, 'sales', String(saleId));
        const snap = await tx.get(saleRef);
        if (snap.exists() && snap.data().status === 'submitted') {
          sales.push({ saleId: String(saleId), ref: saleRef, data: snap.data() });
        }
      }

      if (status === 'approved') {
        const deductByProduct = new Map();
        const customerAgg = new Map();
        for (const { saleId, data: sale } of sales) {
          const refCode = `SALE-${sale.date || fresh.date || ''}-${saleId.slice(0, 6).toUpperCase()}`;
          for (const item of sale.items || []) {
            deductByProduct.set(String(item.productId), (deductByProduct.get(String(item.productId)) || 0) + (item.qty || 0));
            tx.set(doc(db, 'stockMovements', `sale-${saleId}-${item.productId}`), {
              type: 'sell',
              productId: item.productId,
              productName: item.name || '',
              qty: item.qty || 0,
              rate: item.price || 0,
              amount: (item.qty || 0) * (item.price || 0),
              orderNumber: refCode,
              createdAt: serverTimestamp(),
            });
          }
          const phoneKey = normalizePhone(sale.phone);
          if (phoneKey) {
            const agg = customerAgg.get(phoneKey) || { total: 0, count: 0, sale };
            agg.total += saleTotalOf(sale);
            agg.count += 1;
            customerAgg.set(phoneKey, agg);
          }
        }

        for (const [productId, qty] of deductByProduct) {
          const productRef = doc(db, 'products', productId);
          const prodSnap = await tx.get(productRef);
          if (prodSnap.exists() && typeof prodSnap.data().stock === 'number') {
            tx.update(productRef, { stock: prodSnap.data().stock - qty });
          }
        }

        for (const [phoneKey, agg] of customerAgg) {
          const customerRef = doc(db, 'customers', phoneKey);
          const custSnap = await tx.get(customerRef);
          if (!custSnap.exists()) {
            tx.set(customerRef, {
              name: agg.sale.buyerName || '',
              phone: phoneKey,
              email: agg.sale.email || '',
              totalSpent: agg.total,
              purchaseCount: agg.count,
              lastPurchaseAt: serverTimestamp(),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            tx.update(customerRef, {
              name: agg.sale.buyerName || custSnap.data().name || '',
              email: agg.sale.email || custSnap.data().email || '',
              totalSpent: (custSnap.data().totalSpent || 0) + agg.total,
              purchaseCount: (custSnap.data().purchaseCount || 0) + agg.count,
              lastPurchaseAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }

        sales.forEach(({ ref }) => tx.update(ref, { status: 'approved', reviewedBy: reviewerEmail || '' }));
      } else {
        sales.forEach(({ ref }) => tx.update(ref, { status: 'rejected', reviewedBy: reviewerEmail || '' }));
      }
    } else if (status === 'approved' && Array.isArray(fresh.entries)) {
      // Legacy per-product entry reports: deduct stock and log sell movements.
      // Online quantities already deducted stock at order time, so not again here.
      for (const entry of fresh.entries) {
        if (!(entry.qtyManual > 0)) continue;
        const productRef = doc(db, 'products', String(entry.productId));
        const prodSnap = await tx.get(productRef);
        if (prodSnap.exists() && typeof prodSnap.data().stock === 'number') {
          tx.update(productRef, { stock: prodSnap.data().stock - entry.qtyManual });
        }
        tx.set(doc(db, 'stockMovements', `daily-${fresh.date || ''}-${entry.productId}`), {
          type: 'sell',
          productId: entry.productId,
          productName: entry.name || '',
          qty: entry.qtyManual,
          rate: entry.rateManual ?? entry.price ?? 0,
          amount: entry.amountManual ?? entry.qtyManual * (entry.rateManual ?? entry.price ?? 0),
          orderNumber: `DAILY-${fresh.date || ''}`,
          createdAt: serverTimestamp(),
        });
      }
    }

    tx.update(reportRef, {
      status,
      reviewedBy: reviewerEmail || '',
      reviewedAt: serverTimestamp(),
    });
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
    // Legacy applied sales stay applied (their effects were reversed+reapplied
    // above) — resetting them to 'unsubmitted' would let a later batch approval
    // apply the same sale a second time.
    status: isLegacyAppliedSale(oldSale) ? 'approved' : 'unsubmitted',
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
