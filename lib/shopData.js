import {
  createCustomer,
  createProfile,
  createDailySale,
  createOrder,
  createOrderItem,
  createProduct,
  createProductCost,
  createRequest as createRequestOp,
  createSale,
  createSaleItem,
  createStockMovement,
  decrementStock,
  deleteOrder as deleteOrderOp,
  deleteOrderItem as deleteOrderItemOp,
  deleteProduct,
  deleteProductCost,
  deleteSale,
  deleteSaleItem,
  getProfileByFirebaseUid,
  listCustomersStaff,
  listDailySalesStaff,
  listMyOrders,
  listMyRequests,
  listOrdersStaff,
  listProducts,
  listProductsStaff,
  listProfilesStaff,
  listRequestsStaff,
  listSalesStaff,
  listStockMovementsStaff,
  reviewDailySale as reviewDailySaleOp,
  updateCustomer as updateCustomerOp,
  updateDailySale,
  updateOrderStatus as updateOrderStatusOp,
  updateProduct,
  updateProductCost,
  updateProfileRole,
  updateRequestStatus,
  updateSale,
} from '@dataconnect/generated';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { auth, functionsClient, isFirebaseConfigured, storage } from './firebase';
import { dataConnect, isDataConnectConfigured } from './dataconnect';
import { bogoFreeUnits } from '../utils/pricing';

const dc = () => dataConnect;
const ready = () => isFirebaseConfigured && isDataConnectConfigured && dataConnect;
const uuid = () => crypto.randomUUID();

// Data Connect returns UUIDs undashed (32 hex chars, no separators) — accept both forms.
const UUID_RE = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{32})$/i;
const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);

/** Guard against local-fallback numeric IDs reaching Data Connect UUID variables. */
function assertDbId(value, label = 'Product') {
  if (value != null && !isUuid(String(value))) {
    throw new Error(
      `${label} “${value}” is local demo data, not a database record. ` +
        'Seed Data Connect first (npm run seed), reload, then try again.'
    );
  }
}

function toDate(v) {
  if (!v) return null;
  if (v instanceof Date) return v;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}
function parseJson(v) {
  if (!v) return undefined;
  if (typeof v !== 'string') return v;
  try {
    return JSON.parse(v);
  } catch {
    return undefined;
  }
}
function dateOnly(v) {
  return v ? String(v).slice(0, 10) : undefined;
}

async function resolveProfileIdByFirebaseUid(firebaseUid) {
  if (!firebaseUid || !ready()) return null;
  try {
    const { data } = await getProfileByFirebaseUid(dc(), { firebaseUid });
    return data?.profiles?.[0]?.id || null;
  } catch {
    return null;
  }
}

/* ---------------- Products ---------------- */

/** Canonical internal ID form: undashed lowercase (what the SDK returns). */
export function normalizeUuid(v) {
  return v == null ? v : String(v).replaceAll('-', '').toLowerCase();
}

function mapProduct(row, { staff = false } = {}) {
  return {
    ...row,
    id: normalizeUuid(row.id),
    comboWithId: row.comboWith?.id ? normalizeUuid(row.comboWith.id) : null,
    comboWithName: row.comboWith?.name || null,
    comboWithImage: row.comboWith?.image || null,
    comboWithCategory: row.comboWith?.category || null,
    comboPartner: row.comboWith
      ? { ...row.comboWith, id: normalizeUuid(row.comboWith.id) }
      : null,
    comboWith: undefined,
    comboItems: (parseJson(row.comboItems) || []).map((c) => ({
      ...c,
      productId: c.productId ? normalizeUuid(c.productId) : c.productId,
    })),
    productCost: undefined,
    stock: typeof row.stock === 'number' ? row.stock : undefined,
    costPrice: staff ? row.productCost?.costPrice ?? 0 : 0,
    _costId: row.productCost?.id || null,
    images: Array.isArray(row.images) && row.images.length > 0 ? row.images : row.image ? [row.image] : [],
    offerStart: dateOnly(row.offerStart),
    offerEnd: dateOnly(row.offerEnd),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  };
}

/** Exploded variables for CreateProduct/UpdateProduct mutations from an app product object.
 *  All Int fields are coerced to integers (GraphQL Int! rejects floats/strings). */
function productVars(p) {
  const intOrNull = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && v !== null && v !== undefined && v !== '' ? Math.round(n) : null;
  };
  const images = (
    Array.isArray(p.images) ? p.images : p.image ? [p.image] : []
  ).filter(Boolean);
  return {
    name: p.name,
    category: p.category,
    sport: p.sport,
    price: Math.round(Number(p.price) || 0),
    oldPrice: intOrNull(p.oldPrice),
    rating: p.rating != null && p.rating !== '' ? Number(p.rating) : null,
    reviews: p.reviews != null && p.reviews !== '' ? Math.floor(Number(p.reviews)) || 0 : null,
    badge: p.badge || null,
    description: p.description || null,
    image: images[0] || null,
    images,
    stock: typeof p.stock === 'number' ? Math.floor(p.stock) : null,
    stockTracked: Boolean(p.stockTracked || (p.stock || 0) > 0 || (p.costPrice || 0) > 0),
    offerPrice: Number(p.offerPrice) > 0 ? Math.round(Number(p.offerPrice)) : null,
    offerLabel: Number(p.offerPrice) > 0 ? p.offerLabel || 'Special offer' : null,
    offerStart: Number(p.offerPrice) > 0 && p.offerStart ? String(p.offerStart).slice(0, 10) : null,
    offerEnd: Number(p.offerPrice) > 0 && p.offerEnd ? String(p.offerEnd).slice(0, 10) : null,
    discountPercent: Math.min(90, Math.max(0, Math.floor(Number(p.discountPercent) || 0))),
    bogoBuyQty: Math.max(0, Math.floor(Number(p.bogoBuyQty) || 0)),
    bogoGetQty: Math.max(0, Math.floor(Number(p.bogoGetQty) || 0)),
    comboWithId: p.comboWithId ? normalizeUuid(p.comboWithId) : null,
    comboPrice: Number(p.comboPrice) > 0 ? Math.round(Number(p.comboPrice)) : null,
    comboItems:
      Array.isArray(p.comboItems) && p.comboItems.length > 0
        ? JSON.stringify(
            p.comboItems.map((c) => ({
              ...c,
              productId: c.productId ? normalizeUuid(c.productId) : c.productId,
              qty: Math.max(1, Math.floor(Number(c.qty) || 1)),
              price: Math.round(Number(c.price) || 0),
            }))
          )
        : null,
  };
}

async function upsertCost(productId, costPrice, existingCostId) {
  if (costPrice === null || costPrice === undefined || costPrice === '') return;
  const cost = Math.round(Number(costPrice));
  if (!Number.isFinite(cost) || cost < 0) return;
  const pid = normalizeUuid(productId);
  if (existingCostId) {
    await updateProductCost(dc(), { id: existingCostId, costPrice: cost });
  } else {
    await createProductCost(dc(), { id: uuid(), costPrice: cost, productId: pid });
  }
}

async function staffProducts() {
  const { data } = await listProductsStaff(dc());
  return (data?.products || []).map((r) => mapProduct(r, { staff: true }));
}

/**
 * Fetch the catalog. Public by default (costs stripped server-side by query
 * selection); staff callers pass includePrivate to merge wholesale costs.
 * Returns null when Data Connect is not configured / empty / unreachable —
 * callers fall back to the local catalog in data/products.js.
 */
export async function fetchProducts(options = {}) {
  if (!ready()) return null;
  try {
    if (options.includePrivate) {
      // Staff callers must NEVER silently downgrade to public rows (costPrice=0
      // would overwrite real costs on the next edit approval). Fail loudly so
      // dashboards keep their previous staff data instead.
      const staff = await staffProducts();
      if (staff.length > 0) return staff;
      // Empty staff result (e.g. preview/no claim yet): fall through to public
      // only when the catalog is genuinely empty via the public query below.
    }
    const { data } = await listProducts(dc());
    const list = (data?.products || []).map((r) => mapProduct(r));
    return list.length > 0 ? list : null;
  } catch (err) {
    console.warn('[shopData] fetchProducts failed, using local catalog:', err);
    return null;
  }
}

/* ---------------- Stock movement helpers ---------------- */

async function fetchStaffById() {
  try {
    const staff = await staffProducts();
    return new Map(staff.map((p) => [String(p.id), p]));
  } catch {
    return new Map();
  }
}

/**
 * Apply stock deltas + ledger lines. Quantities are aggregated per product
 * first (duplicate lines for one product — different sizes etc. — must not
 * overwrite each other with stale absolute values). Staff update the full
 * product row; guest deductions fall back to the DecrementStock mutation
 * computed from the public catalog.
 */
async function applyStockLines(lines, refCode, sign = 1, staffById = null) {
  const byId = staffById || (await fetchStaffById());
  let publicById = null;

  const aggregated = new Map();
  for (const line of lines || []) {
    aggregated.set(String(line.productId), (aggregated.get(String(line.productId)) || 0) + (line.shipQty || 0));
  }

  for (const [productId, shipQty] of aggregated) {
    if (shipQty <= 0) continue;
    try {
      const product = byId.get(productId);
      if (product && typeof product.stock === 'number') {
        await updateProduct(dc(), {
          id: product.id,
          ...productVars({ ...product, stock: Math.max(0, product.stock - sign * shipQty) }),
        });
      } else if (sign === 1) {
        if (!publicById) {
          try {
            const { data } = await listProducts(dc());
            publicById = new Map((data?.products || []).map((r) => [String(r.id), r]));
          } catch {
            publicById = new Map();
          }
        }
        const pub = publicById.get(productId);
        if (pub && typeof pub.stock === 'number') {
          await decrementStock(dc(), { id: pub.id, stock: Math.max(0, pub.stock - shipQty) });
        }
      }
    } catch (err) {
      console.warn('[shopData] stock update failed:', err);
    }
  }

  for (const line of lines || []) {
    try {
      await createStockMovement(dc(), {
        id: uuid(),
        type: 'sell',
        productId: line.productId,
        productName: line.name || '',
        quantity: sign * line.shipQty,
        rate: line.rate || 0,
        amount: sign * line.amount,
        supplier: null,
        date: null,
        orderNumber: refCode,
        requestId: null,
      });
    } catch (err) {
      console.warn('[shopData] stock movement failed:', err);
    }
  }
}

function orderStockLines(items) {
  const lines = [];
  for (const item of items || []) {
    if (Array.isArray(item.comboItems) && item.comboItems.length > 0) {
      for (const comp of item.comboItems) {
        const shipQty = (Number(comp.qty) || 0) * (item.qty || 0);
        if (shipQty <= 0) continue;
        lines.push({
          productId: comp.productId,
          name: comp.name,
          shipQty,
          rate: comp.price || 0,
          amount: shipQty * (comp.price || 0),
        });
      }
    } else {
      const free = bogoFreeUnits(item, item.qty || 0);
      lines.push({
        productId: item.id,
        name: item.name,
        shipQty: (item.qty || 0) + free,
        rate: item.price || 0,
        amount: (item.qty || 0) * (item.price || 0),
      });
    }
  }
  return lines;
}

async function applyOrderStock(items, refCode, sign = 1) {
  await applyStockLines(orderStockLines(items), refCode, sign);
}

/* ---------------- Orders ---------------- */

function mapOrderItems(rows) {
  return (rows || []).map((it) => ({
    id: it.product?.id,
    name: it.name,
    qty: it.quantity,
    price: it.price,
    size: it.size || '',
    comboItems: parseJson(it.comboItems),
    bogoBuyQty: it.bogoBuyQty || 0,
    bogoGetQty: it.bogoGetQty || 0,
  }));
}

function mapOrder(row) {
  return {
    ...row,
    id: row.orderNumber,
    _uuid: row.id,
    orderNumber: row.orderNumber,
    customerUid: row.customer?.firebaseUid || null,
    items: mapOrderItems(row.items),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  };
}

/**
 * Save a placed order: insert order + items, then best-effort stock deduction
 * (staff tokens only — guest orders record movements but stock update may be
 * denied by authorization until a server-side function exists). Prices are
 * taken from the cart snapshot (already re-validated at checkout).
 */
export async function saveOrder(order) {
  if (!ready()) return null;
  for (const item of order.items || []) {
    assertDbId(item.id, 'Cart item');
    (item.comboItems || []).forEach((comp) => assertDbId(comp.productId, 'Combo item'));
  }
  const customerId = order.customerUid
    ? await resolveProfileIdByFirebaseUid(order.customerUid)
    : null;
  const orderId = uuid();
  await createOrder(dc(), {
    id: orderId,
    orderNumber: order.orderNumber,
    customerId,
    email: typeof order.email === 'string' ? order.email.trim().toLowerCase() : order.email,
    phone: order.phone || null,
    firstName: order.firstName || null,
    lastName: order.lastName || null,
    address: order.address || null,
    city: order.city || null,
    zip: order.zip || null,
    paymentMethod: order.paymentMethod || null,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    status: order.status || 'placed',
  });
  const createdItemIds = [];
  try {
    for (const item of order.items || []) {
      const itemId = uuid();
      await createOrderItem(dc(), {
        id: itemId,
        orderId,
        productId: item.id,
        name: item.name,
        quantity: item.qty,
        price: item.price,
        size: item.size || null,
        comboItems: item.comboItems ? JSON.stringify(item.comboItems) : null,
        bogoBuyQty: item.bogoBuyQty || 0,
        bogoGetQty: item.bogoGetQty || 0,
      });
      createdItemIds.push(itemId);
    }
  } catch (err) {
    // Roll back the partial order so no orphan/half-written order remains.
    for (const itemId of createdItemIds) {
      await deleteOrderItemOp(dc(), { id: itemId }).catch(() => {});
    }
    await deleteOrderOp(dc(), { id: orderId }).catch(() => {});
    throw err;
  }
  await applyOrderStock(order.items, order.orderNumber, 1);
  return order.orderNumber;
}

export async function fetchAllOrders() {
  if (!ready()) return [];
  const { data } = await listOrdersStaff(dc());
  return (data?.orders || []).map(mapOrder);
}

export async function fetchOrdersForUser(uid, email) {
  if (!ready() || !uid) return [];
  try {
    const { data } = await listMyOrders(dc());
    return (data?.orders || []).map(mapOrder);
  } catch (err) {
    console.warn('[shopData] fetchOrdersForUser failed:', err);
    return [];
  }
}

export async function updateOrderStatus(orderNumber, status) {
  const staffOrders = await fetchAllOrders();
  const order = staffOrders.find((o) => o.orderNumber === orderNumber);
  if (!order) throw new Error('Order not found.');
  const previous = order.status || 'placed';
  await updateOrderStatusOp(dc(), { id: order._uuid, status });
  if (status === 'cancelled' && previous !== 'cancelled') {
    await applyOrderStock(order.items, `${orderNumber}-REV`, -1);
  } else if (previous === 'cancelled' && status !== 'cancelled') {
    await applyOrderStock(order.items, orderNumber, 1);
  }
}

/* ---------------- Approval requests (manager -> owner) ---------------- */

function mapRequest(row) {
  return {
    docId: row.id,
    type: row.type,
    status: row.status,
    summary: row.summary,
    productId: row.product?.id || null,
    product: parseJson(row.payload),
    before: parseJson(row.beforePayload),
    buy:
      row.buyQty != null
        ? {
            productId: row.product?.id,
            qty: row.buyQty,
            costPrice: row.buyCost,
            supplier: row.supplier || '',
            date: row.buyDate ? String(row.buyDate).slice(0, 10) : '',
          }
        : undefined,
    summaryProductName: row.summaryProductName || undefined,
    requestedBy: row.requestedBy?.firebaseUid || null,
    requestedByEmail: row.requestedByEmail,
    reviewedBy: row.reviewedBy || undefined,
    reviewedAt: toDate(row.reviewedAt),
    createdAt: toDate(row.createdAt),
  };
}

export async function createRequest(request) {
  if (!ready()) throw new Error('Firebase is not configured.');
  assertDbId(request.productId);
  if (request.product?.id != null) assertDbId(request.product.id);
  if (request.buy?.productId != null) assertDbId(request.buy.productId, 'Buy product');
  if (request.product?.comboWithId != null) assertDbId(request.product.comboWithId, 'Combo partner');
  (request.product?.comboItems || []).forEach((c) => assertDbId(c.productId, 'Combo item'));
  const requestedById = await resolveProfileIdByFirebaseUid(request.requestedBy);
  if (!requestedById) throw new Error('Your profile is still being created — sign in again and retry.');
  const buy = request.type === 'buy' ? request.buy : null;
  await createRequestOp(dc(), {
    id: uuid(),
    type: request.type,
    status: 'pending',
    summary: request.summary,
    // 'create' requests reference a product that does not exist yet — linking it
    // would violate request_product_id_fkey. The payload JSON carries its future
    // id; approval creates the product (and could link it then).
    productId: request.type === 'create' ? null : request.productId || buy?.productId || null,
    payload: request.product ? JSON.stringify(request.product) : null,
    beforePayload: request.before ? JSON.stringify(request.before) : null,
    buyQty: buy?.qty ?? null,
    buyCost: buy?.costPrice ?? null,
    supplier: buy?.supplier || null,
    buyDate: buy?.date || null,
    summaryProductName: request.summaryProductName || null,
    requestedById,
    requestedByEmail: request.requestedByEmail,
  });
}

export async function fetchRequests({ pendingOnly = false } = {}) {
  if (!ready()) return [];
  const { data } = await listRequestsStaff(dc());
  const all = (data?.requests || []).map(mapRequest);
  const filtered = pendingOnly ? all.filter((r) => r.status === 'pending') : all;
  return filtered.sort(
    (a, b) => (b.createdAt?.getTime?.() || 0) - (a.createdAt?.getTime?.() || 0)
  );
}

export async function fetchMyRequests(uid) {
  if (!ready() || !uid) return [];
  const { data } = await listMyRequests(dc());
  return (data?.requests || []).map((r) => ({
    docId: r.id,
    type: r.type,
    status: r.status,
    summary: r.summary,
    reviewedBy: r.reviewedBy || undefined,
    createdAt: toDate(r.createdAt),
  }));
}

/** Claim (pending -> approved) exactly once, apply effects, roll claim back on failure. */
export async function applyRequest(request, reviewerEmail) {
  if (!ready()) throw new Error('Firebase is not configured.');
  const fresh = (await fetchRequests()).find((r) => r.docId === request.docId);
  if (!fresh || fresh.status !== 'pending') throw new Error('This request has already been reviewed.');

  await updateRequestStatus(dc(), { id: request.docId, status: 'approved', reviewedBy: reviewerEmail || '' });
  try {
    if (fresh.type === 'create') {
      const product = { ...fresh.product };
      if (!isUuid(String(product.id))) product.id = crypto.randomUUID();
      // Idempotent retry: a previous attempt may have created the product but
      // failed later (rolling the claim back to pending) — don't re-insert it.
      const staffById = await fetchStaffById();
      const existing = staffById.get(String(product.id));
      if (!existing) {
        try {
          await createProduct(dc(), { id: product.id, ...productVars(product) });
        } catch (err) {
          if (!/unique|ALREADY_EXISTS|product_pkey/i.test(err.message || '')) throw err;
          console.warn('[shopData] createProduct already exists, treating as applied:', product.id);
        }
      }
      await upsertCost(product.id, product.costPrice, existing?._costId || null);
    } else if (fresh.type === 'update') {
      const payload = { ...fresh.product };
      const staffById = await fetchStaffById();
      const current = staffById.get(String(payload.id));
      if (!current) throw new Error('This product no longer exists.');
      const beforeStock = typeof fresh.before?.stock === 'number' ? fresh.before.stock : 0;
      const payloadStock = typeof payload.stock === 'number' ? payload.stock : beforeStock;
      const currentStock = typeof current.stock === 'number' ? current.stock : 0;
      // If a previous attempt already applied the delta, current stock will equal
      // the intended absolute value — don't apply the delta a second time.
      const alreadyApplied = currentStock === payloadStock && payloadStock !== beforeStock;
      const merged = {
        ...current,
        ...payload,
        stock: alreadyApplied ? currentStock : currentStock + (payloadStock - beforeStock),
      };
      await updateProduct(dc(), { id: payload.id, ...productVars(merged) });
      await upsertCost(payload.id, payload.costPrice, current._costId);
    } else if (fresh.type === 'delete') {
      const staffById = await fetchStaffById();
      const current = staffById.get(String(fresh.productId));
      if (current?._costId) await deleteProductCost(dc(), { id: current._costId });
      await deleteProduct(dc(), { id: fresh.productId });
    } else if (fresh.type === 'buy') {
      const buy = fresh.buy;
      const staffById = await fetchStaffById();
      const current = staffById.get(String(buy.productId));
      if (!current) throw new Error('This product no longer exists.');
      // Idempotent retry: if a previous attempt already wrote the buy movement
      // for this request, its stock/cost effects were applied — skip re-applying.
      const movements = await fetchStockMovements().catch(() => []);
      if (!movements.some((m) => m.requestId === fresh.docId)) {
        await updateProduct(dc(), {
          id: current.id,
          ...productVars({ ...current, stock: (typeof current.stock === 'number' ? current.stock : 0) + buy.qty, stockTracked: true }),
        });
        await upsertCost(buy.productId, buy.costPrice, current._costId);
        await createStockMovement(dc(), {
          id: uuid(),
          type: 'buy',
          productId: buy.productId,
          productName: fresh.summaryProductName || current.name,
          quantity: buy.qty,
          rate: buy.costPrice,
          amount: buy.qty * buy.costPrice,
          supplier: buy.supplier || null,
          date: buy.date || null,
          orderNumber: null,
          requestId: fresh.docId,
        });
      }
    } else {
      throw new Error(`Unknown request type: ${fresh.type}`);
    }
  } catch (err) {
    await updateRequestStatus(dc(), { id: request.docId, status: 'pending', reviewedBy: '' }).catch(() => {});
    throw err;
  }
}

export async function rejectRequest(request, reviewerEmail) {
  await updateRequestStatus(dc(), { id: request.docId, status: 'rejected', reviewedBy: reviewerEmail || '' });
}

/* ---------------- Direct catalog writes (owner mode) ---------------- */

export async function saveProductDirect(product) {
  const staffById = await fetchStaffById();
  const existing = staffById.get(String(product.id));
  const vars = { id: product.id, ...productVars(product) };
  if (existing) await updateProduct(dc(), vars);
  else await createProduct(dc(), vars);
  await upsertCost(product.id, product.costPrice, existing?._costId || null);
}

export async function deleteProductDirect(productId) {
  const staffById = await fetchStaffById();
  const existing = staffById.get(String(productId));
  if (existing?._costId) await deleteProductCost(dc(), { id: existing._costId });
  await deleteProduct(dc(), { id: productId });
}

export async function recordBuyDirect(buy, productName) {
  const staffById = await fetchStaffById();
  const current = staffById.get(String(buy.productId));
  if (!current) throw new Error('Product not found.');
  await updateProduct(dc(), {
    id: current.id,
    ...productVars({ ...current, stock: (typeof current.stock === 'number' ? current.stock : 0) + buy.qty, stockTracked: true }),
  });
  await upsertCost(buy.productId, buy.costPrice, current._costId);
  await createStockMovement(dc(), {
    id: uuid(),
    type: 'buy',
    productId: buy.productId,
    productName: productName || current.name,
    quantity: buy.qty,
    rate: buy.costPrice,
    amount: buy.qty * buy.costPrice,
    supplier: buy.supplier || null,
    date: buy.date || null,
    orderNumber: null,
    requestId: 'direct',
  });
}

/* ---------------- Stock movements & users ---------------- */

export async function fetchStockMovements() {
  if (!ready()) return [];
  const { data } = await listStockMovementsStaff(dc());
  return (data?.stockMovements || []).map((m) => ({
    id: m.id,
    type: m.type,
    productId: m.product?.id,
    productName: m.productName,
    qty: m.quantity,
    rate: m.rate,
    amount: m.amount,
    supplier: m.supplier || '',
    date: m.date ? String(m.date).slice(0, 10) : '',
    orderNumber: m.orderNumber || '',
    requestId: m.requestId || '',
    createdAt: toDate(m.createdAt),
  }));
}

export async function fetchUsers() {
  if (!ready()) return [];
  const { data } = await listProfilesStaff(dc());
  return (data?.profiles || [])
    .map((p) => ({
      uid: p.firebaseUid,
      docId: p.id,
      email: p.email,
      displayName: p.displayName || '',
      role: p.role || 'customer',
      createdAt: toDate(p.createdAt),
    }))
    .sort((a, b) => String(a.email || '').localeCompare(String(b.email || '')));
}

async function grantViaApi(payload) {
  const currentUser = auth?.currentUser;
  if (!currentUser) throw new Error('You must be signed in as owner.');
  const token = await currentUser.getIdToken();
  const res = await fetch('/api/grant-role', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Role grant failed (${res.status}).`);
  return data;
}

/** Try the deployed Cloud Function first; fall back to the local /api/grant-role
 *  route (works on the dev/local server with serviceAccountKey.json; needs
 *  Blaze/functions or the key env var when deployed). */
async function grantClaim(callableName, payload) {
  if (!functionsClient) {
    return grantViaApi({ action: callableName === 'grantRole' ? 'grant' : 'provision', ...payload });
  }
  try {
    const fn = httpsCallable(functionsClient, callableName);
    const result = await fn(payload);
    return result.data;
  } catch (err) {
    if (err.code === 'functions/not-found' || err.code === 'functions/failed-precondition') {
      return grantViaApi({ action: callableName === 'grantRole' ? 'grant' : 'provision', ...payload });
    }
    throw err;
  }
}

export async function setUserRole(uidOrDocId, role) {
  const users = await fetchUsers();
  const target = users.find((u) => u.docId === uidOrDocId || u.uid === uidOrDocId);
  if (!target) throw new Error('User profile not found.');
  let claimError = null;
  try {
    await grantClaim('grantRole', { targetUid: target.uid, role });
  } catch (err) {
    claimError = err;
  }
  // Mirror the role into the Data Connect profile row either way, so the
  // dashboard save persists even if the login claim could not be set yet.
  await updateProfileRole(dc(), { id: target.docId, role });
  if (claimError) {
    throw new Error(
      `Profile role saved as ${role}, but the login claim was not set: ${claimError.message} ` +
        `${target.email} needs the claim (Blaze functions deploy or: node scripts/set-role-claim.mjs ${target.email} ${role}) ` +
        'and a sign-out/in before manager access fully activates.'
    );
  }
}

/**
 * Owner-driven provisioning: type email + password + role in the owner
 * dashboard. Creates the login if it does not exist yet, otherwise just
 * grants the role claim to the existing account with that email. Also
 * ensures the Data Connect profile row exists with the mirrored role.
 */
export async function provisionUser(email, password, role = 'manager') {
  const resultData = await grantClaim('provisionUser', {
    email: email.trim().toLowerCase(),
    password,
    role,
  });
  const { uid, created } = resultData;
  const users = await fetchUsers().catch(() => []);
  const existing = users.find((u) => u.uid === uid);
  if (existing) {
    if (existing.role !== role) {
      await updateProfileRole(dc(), { id: existing.docId, role });
    }
  } else {
    await createProfile(dc(), {
      id: crypto.randomUUID(),
      firebaseUid: uid,
      email: email.trim().toLowerCase(),
      displayName: null,
      role,
    });
  }
  return { ...resultData, created: Boolean(created) };
}

/* ---------------- Daily sales reports (manager -> owner) ---------------- */

export function dateKeyOf(value) {
  // Date-only strings are already business-date keys — never shift them by timezone.
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const d = value?.toDate?.() || (value instanceof Date ? value : value ? new Date(value) : null);
  if (!d || Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function todayKey() {
  return dateKeyOf(new Date());
}

function mapDailySale(row) {
  return {
    docId: row.id,
    date: row.date ? String(row.date).slice(0, 10) : '',
    totalSale: row.totalSale,
    systemTotal: row.systemTotal,
    manualTotal: row.manualTotal,
    saleIds: row.saleIds || [],
    entries: parseJson(row.entries),
    note: row.note || '',
    submittedBy: row.submittedBy?.firebaseUid || null,
    submittedByEmail: row.submittedByEmail,
    status: row.status,
    reviewedBy: row.reviewedBy || undefined,
    reviewedAt: toDate(row.reviewedAt),
    createdAt: toDate(row.createdAt),
  };
}

export async function submitDailySale(report) {
  if (!ready()) throw new Error('Firebase is not configured.');
  const submittedById = await resolveProfileIdByFirebaseUid(report.submittedBy);
  const all = await fetchDailySales();
  const mine = all.find(
    (d) => d.date === report.date && d.status === 'pending' && d.submittedBy === report.submittedBy
  );
  // One active day batch per date across all managers: a second pending/approved
  // report for the same date would double-count that day's online total.
  const conflict = all.find(
    (d) =>
      d.date === report.date &&
      (d.status === 'approved' || (d.status === 'pending' && d.submittedBy !== report.submittedBy))
  );
  if (conflict) {
    throw new Error(
      `A daily report for ${report.date} is already ${conflict.status} (${conflict.submittedByEmail || 'another manager'}). ` +
        'Only one batch per day can be submitted/approved.'
    );
  }
  const entriesJson = report.entries ? JSON.stringify(report.entries) : null;
  if (mine) {
    await updateDailySale(dc(), {
      id: mine.docId,
      totalSale: report.totalSale,
      systemTotal: report.systemTotal,
      manualTotal: report.manualTotal ?? 0,
      saleIds: report.saleIds || [],
      entries: entriesJson,
      note: report.note || '',
      status: 'pending',
      reviewedBy: null,
    });
    return mine.docId;
  }
  const id = uuid();
  await createDailySale(dc(), {
    id,
    date: report.date,
    totalSale: report.totalSale,
    systemTotal: report.systemTotal,
    manualTotal: report.manualTotal ?? 0,
    saleIds: report.saleIds || [],
    entries: entriesJson,
    note: report.note || null,
    submittedById,
    submittedByEmail: report.submittedByEmail,
    status: 'pending',
  });
  return id;
}

export async function fetchDailySales() {
  if (!ready()) return [];
  const { data } = await listDailySalesStaff(dc());
  return (data?.dailySales || [])
    .map(mapDailySale)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || ((b.createdAt?.getTime?.() || 0) - (a.createdAt?.getTime?.() || 0)));
}

export async function reviewDailySale(reportOrId, status, reviewerEmail) {
  const docId = typeof reportOrId === 'string' ? reportOrId : reportOrId.docId;
  const all = await fetchDailySales();
  const fresh = all.find((d) => d.docId === docId);
  if (!fresh || fresh.status !== 'pending') throw new Error('This daily report has already been reviewed.');

  // Pre-validate the batch before claiming: every linked sale must exist and
  // still be 'submitted' — otherwise abort instead of silently skipping sales
  // whose stock/customer effects would never apply.
  if (Array.isArray(fresh.saleIds) && fresh.saleIds.length > 0) {
    const salesNow = await fetchManualSales();
    const badIds = [...new Set(fresh.saleIds)].filter((saleId) => {
      const sale = salesNow.find((s) => s.docId === saleId);
      return !sale || sale.status !== 'submitted';
    });
    if (badIds.length > 0) {
      throw new Error(
        `This day batch is inconsistent: ${badIds.length} sale(s) are missing or no longer submitted. ` +
          'Reject the report so the manager can fix and resubmit the day.'
      );
    }
  }

  // Claim first (owner-only mutation), then apply effects; roll back on failure.
  await reviewDailySaleOp(dc(), { id: docId, status, reviewedBy: reviewerEmail || '' });
  try {
    if (Array.isArray(fresh.saleIds) && fresh.saleIds.length > 0) {
      const sales = await fetchManualSales();
      for (const saleId of fresh.saleIds) {
        const sale = sales.find((s) => s.docId === saleId);
        if (!sale || sale.status !== 'submitted') continue;
        if (status === 'approved') {
          const refCode = `SALE-${sale.date || fresh.date}-${String(saleId).slice(0, 6).toUpperCase()}`;
          await applySaleStockInternal(sale.items, refCode, 1);
          await adjustCustomerInternal(sale, saleTotalOf(sale), 1);
          await updateSale(dc(), saleVars(sale, { status: 'approved', reviewedBy: reviewerEmail || '' }));
        } else {
          await updateSale(dc(), saleVars(sale, { status: 'rejected', reviewedBy: reviewerEmail || '' }));
        }
      }
    } else if (status === 'approved' && Array.isArray(fresh.entries)) {
      // Legacy per-product entry reports.
      const staffById = await fetchStaffById();
      for (const entry of fresh.entries) {
        if (!(entry.qtyManual > 0)) continue;
        const product = staffById.get(String(entry.productId));
        if (product) {
          await updateProduct(dc(), {
            id: product.id,
            ...productVars({ ...product, stock: (typeof product.stock === 'number' ? product.stock : 0) - entry.qtyManual }),
          });
        }
        await createStockMovement(dc(), {
          id: uuid(),
          type: 'sell',
          productId: entry.productId,
          productName: entry.name || '',
          quantity: entry.qtyManual,
          rate: Math.round(entry.rateManual ?? entry.price ?? 0),
          amount: Math.round(entry.amountManual ?? entry.qtyManual * (entry.rateManual ?? entry.price ?? 0)),
          supplier: null,
          date: fresh.date || null,
          orderNumber: `DAILY-${fresh.date || ''}`,
          requestId: null,
        });
      }
    }
  } catch (err) {
    // Roll the claim back so the manager can fix + resubmit; if THAT fails the
    // report stays approved/rejected — surface both facts instead of hiding it.
    try {
      await reviewDailySaleOp(dc(), { id: docId, status: 'pending', reviewedBy: reviewerEmail || '' });
    } catch (rollbackErr) {
      console.warn('[shopData] daily report rollback failed:', rollbackErr);
      throw new Error(
        `${err.message} (Additionally the report could not be reset to pending — check it in the owner dashboard before re-approving.)`
      );
    }
    throw err;
  }
}

/* ---------------- Manual sales & customers (manager portal) ----------------
 * Day-batch flow: sales are stored 'unsubmitted' first; when the manager submits
 * the day and the owner approves, stock deducts and customer totals update then.
 */

export function normalizePhone(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length === 10) digits = `91${digits}`;
  return digits;
}

function mapSale(row) {
  return {
    docId: row.id,
    date: row.date ? String(row.date).slice(0, 10) : '',
    buyerName: row.buyerName,
    phone: row.phone,
    email: row.email || '',
    total: row.total,
    note: row.note || '',
    status: row.status,
    soldBy: row.soldBy?.firebaseUid || null,
    soldByEmail: row.soldByEmail || '',
    reviewedBy: row.reviewedBy || undefined,
    createdAt: toDate(row.createdAt),
    items: (row.items || []).map((it) => ({
      _itemId: it.id,
      productId: it.product?.id,
      name: it.name,
      qty: it.quantity,
      price: it.price,
    })),
  };
}

function saleVars(sale, overrides = {}) {
  return {
    id: sale.docId || sale.id,
    date: sale.date,
    buyerName: sale.buyerName,
    phone: sale.phone,
    email: sale.email || null,
    total: sale.total,
    note: sale.note || null,
    status: overrides.status || sale.status || 'unsubmitted',
    reviewedBy: overrides.reviewedBy ?? sale.reviewedBy ?? null,
  };
}

export async function fetchManualSales() {
  if (!ready()) return [];
  const { data } = await listSalesStaff(dc());
  return (data?.sales || []).map(mapSale);
}

async function applySaleStockInternal(items, saleRef, sign = 1) {
  const lines = (items || []).map((item) => ({
    productId: item.productId,
    name: item.name,
    shipQty: item.qty || 0,
    rate: item.price || 0,
    amount: (item.qty || 0) * (item.price || 0),
  }));
  await applyStockLines(lines, saleRef, sign);
}

async function adjustCustomerInternal(saleLike, total, sign) {
  try {
    const phoneKey = normalizePhone(saleLike.phone);
    if (!phoneKey) return;
    const { data } = await listCustomersStaff(dc());
    const existing = (data?.customers || []).find((c) => String(c.phone) === phoneKey);
    if (!existing) {
      if (sign < 0) return;
      await createCustomer(dc(), {
        id: uuid(),
        name: saleLike.buyerName || '',
        phone: phoneKey,
        email: saleLike.email || null,
        totalSpent: total,
        purchaseCount: 1,
        lastPurchaseAt: new Date().toISOString(),
        profileId: null,
      });
      return;
    }
    await updateCustomerOp(dc(), {
      id: existing.id,
      name: sign > 0 ? saleLike.buyerName || existing.name : existing.name,
      phone: existing.phone,
      email: sign > 0 && saleLike.email ? saleLike.email : existing.email || null,
      totalSpent: (existing.totalSpent || 0) + sign * total,
      purchaseCount: (existing.purchaseCount || 0) + sign * 1,
      lastPurchaseAt: sign > 0 ? new Date().toISOString() : existing.lastPurchaseAt || null,
    });
  } catch (err) {
    console.warn('[shopData] customer adjust failed:', err);
  }
}

const saleTotalOf = (sale) =>
  typeof sale?.total === 'number'
    ? sale.total
    : (sale?.items || []).reduce((s, i) => s + i.qty * i.price, 0);

export async function saveManualSale(sale) {
  if (!ready()) throw new Error('Firebase is not configured.');
  (sale.items || []).forEach((item) => assertDbId(item.productId, 'Sale product'));
  const total = (sale.items || []).reduce((sum, i) => sum + i.qty * i.price, 0);
  const saleId = uuid();
  const soldById = await resolveProfileIdByFirebaseUid(sale.soldBy);
  await createSale(dc(), {
    id: saleId,
    date: sale.date,
    buyerName: sale.buyerName,
    phone: sale.phone,
    email: sale.email || null,
    total,
    note: sale.note || null,
    status: 'unsubmitted',
    soldById,
    soldByEmail: sale.soldByEmail || null,
  });
  const createdItemIds = [];
  try {
    for (const item of sale.items || []) {
      const itemId = uuid();
      await createSaleItem(dc(), {
        id: itemId,
        saleId,
        productId: item.productId,
        name: item.name,
        quantity: item.qty,
        price: item.price,
      });
      createdItemIds.push(itemId);
    }
  } catch (err) {
    for (const itemId of createdItemIds) {
      await deleteSaleItem(dc(), { id: itemId }).catch(() => {});
    }
    await deleteSale(dc(), { id: saleId }).catch(() => {});
    throw err;
  }
  return saleId;
}

export async function markSalesSubmitted(saleIds) {
  const sales = await fetchManualSales();
  for (const id of saleIds || []) {
    const sale = sales.find((s) => s.docId === id);
    if (sale) await updateSale(dc(), saleVars({ ...sale, status: 'submitted' }));
  }
}

const isLegacyAppliedSale = (sale) => !sale?.status || sale.status === 'approved';

/** Correct a mistaken manual sale. Unsubmitted/rejected sales just update the doc
 *  (replacing items); legacy already-applied sales get stock/customer reversed + reapplied. */
export async function updateManualSale(saleId, oldSale, newSale) {
  if (!ready()) throw new Error('Firebase is not configured.');
  if (oldSale?.status === 'submitted') {
    throw new Error('This sale is already submitted in a day batch and cannot be edited. Wait for the owner to review the day.');
  }
  const newTotal = (newSale.items || []).reduce((sum, i) => sum + i.qty * i.price, 0);
  const legacy = isLegacyAppliedSale(oldSale);

  if (legacy) {
    const oldRef = `SALE-${oldSale.date || ''}-${String(saleId).slice(0, 6).toUpperCase()}-REV`;
    await applySaleStockInternal(oldSale.items, oldRef, -1);
    await adjustCustomerInternal(oldSale, saleTotalOf(oldSale), -1);
    const newRef = `SALE-${newSale.date || ''}-${String(saleId).slice(0, 6).toUpperCase()}`;
    await applySaleStockInternal(newSale.items, newRef, 1);
    await adjustCustomerInternal(newSale, newTotal, 1);
  }

  await updateSale(dc(), {
    id: saleId,
    date: newSale.date,
    buyerName: newSale.buyerName,
    phone: newSale.phone,
    email: newSale.email || null,
    total: newTotal,
    note: newSale.note || null,
    status: legacy ? 'approved' : 'unsubmitted',
    reviewedBy: legacy ? oldSale.reviewedBy || null : null,
  });

  // Replace item rows in both paths (legacy included) so line items always
  // match the edited sale — stock/customer were already reversed+reapplied above.
  const fresh = (await fetchManualSales()).find((s) => s.docId === saleId);
  for (const item of fresh?.items || oldSale.items || []) {
    if (item._itemId) await deleteSaleItem(dc(), { id: item._itemId });
  }
  for (const item of newSale.items || []) {
    await createSaleItem(dc(), {
      id: uuid(),
      saleId,
      productId: item.productId,
      name: item.name,
      quantity: item.qty,
      price: item.price,
    });
  }
}

/** Delete a manual sale. Unsubmitted/rejected sales simply disappear;
 *  legacy already-applied sales first restore stock and customer totals. */
export async function deleteManualSale(sale) {
  if (!ready()) throw new Error('Firebase is not configured.');
  if (sale?.status === 'submitted') {
    throw new Error('This sale is already submitted in a day batch and cannot be deleted. Wait for the owner to review the day.');
  }
  if (isLegacyAppliedSale(sale)) {
    const saleRef = `SALE-${sale.date || ''}-${String(sale.docId).slice(0, 6).toUpperCase()}-REV`;
    await applySaleStockInternal(sale.items, saleRef, -1);
    await adjustCustomerInternal(sale, saleTotalOf(sale), -1);
  }
  for (const item of sale.items || []) {
    if (item._itemId) await deleteSaleItem(dc(), { id: item._itemId });
  }
  await deleteSale(dc(), { id: sale.docId });
}

export async function fetchCustomers() {
  if (!ready()) return [];
  const { data } = await listCustomersStaff(dc());
  return (data?.customers || []).map((c) => ({
    docId: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email || '',
    totalSpent: c.totalSpent || 0,
    purchaseCount: c.purchaseCount || 0,
    lastPurchaseAt: toDate(c.lastPurchaseAt),
    createdAt: toDate(c.createdAt),
  }));
}

export async function saveCustomer(docId, data) {
  await createCustomer(dc(), {
    id: uuid(),
    name: data.name,
    // Phone must be a real normalized number or an explicit email sentinel —
    // never digits extracted from emails/docIds (they manufacture fake phones).
    phone: normalizePhone(data.phone) || (data.email ? `email:${String(data.email).toLowerCase()}` : String(docId || '')),
    email: data.email || null,
    totalSpent: data.totalSpent || 0,
    purchaseCount: data.purchaseCount || 0,
    lastPurchaseAt: data.lastPurchaseAt ? new Date(data.lastPurchaseAt).toISOString() : null,
    profileId: null,
  });
}

export async function updateCustomer(docId, data) {
  const all = await fetchCustomers();
  const current = all.find((c) => c.docId === docId);
  if (!current) throw new Error('Customer not found.');
  await updateCustomerOp(dc(), {
    id: docId,
    name: data.name ?? current.name,
    // Always store digits-normalized phone (or keep the existing sentinel/value).
    phone: data.phone !== undefined
      ? normalizePhone(data.phone) || current.phone
      : current.phone,
    email: data.email ?? current.email,
    totalSpent: current.totalSpent || 0,
    purchaseCount: current.purchaseCount || 0,
    lastPurchaseAt: current.lastPurchaseAt ? new Date(current.lastPurchaseAt).toISOString() : null,
  });
}

/* ---------------- Storage ---------------- */

/**
 * Upload a product image to Firebase Storage and return its public download URL.
 * Used by manager photo uploads; requires a Storage bucket in this project.
 */
export async function uploadProductImage(file, path) {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured. Fill in .env.local first.');
  }
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}
