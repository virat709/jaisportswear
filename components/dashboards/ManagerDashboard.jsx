'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { products as localProducts, CATEGORIES } from '../../data/products';
import {
  createRequest,
  dateKeyOf,
  deleteProductDirect,
  fetchAllOrders,
  fetchCustomers,
  fetchDailySales,
  fetchManualSales,
  fetchMyRequests,
  fetchProducts,
  fetchStockMovements,
  deleteManualSale,
  markSalesSubmitted,
  normalizePhone,
  recordBuyDirect,
  saveCustomer,
  saveManualSale,
  saveProductDirect,
  submitDailySale,
  todayKey,
  updateCustomer,
  updateManualSale,
  updateOrderStatus,
  uploadProductImage,
} from '../../lib/shopData';
import { formatPrice } from '../../utils/formatPrice';
import { effectivePrice, isStockTracked } from '../../utils/pricing';
import ProfitTable from './ProfitTable';
import AnalyticsPanel from './AnalyticsPanel';
import { DashHeader, DashTabs, EmptyState, formatDate, OrderItems, StatusBadge, whatsappLink } from './shared';
import ChangePassword from '../ChangePassword';

const ORDER_STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const BADGES = ['', 'New', 'Bestseller'];

const emptyForm = {
  name: '', category: 'Apparel', sport: 'Training', price: '', oldPrice: '',
  rating: '4.5', reviews: '0', badge: '', description: '',
  stock: '0', costPrice: '',
  offerPrice: '', offerLabel: '', offerStart: '', offerEnd: '', discountPercent: '',
  bogoBuyQty: '', bogoGetQty: '',
  comboWithId: '', comboPrice: '',
  imagesText: '',
};

function fmtVal(key, v) {
  if (v === null || v === undefined || v === '') return '—';
  if (key === 'comboItems' && Array.isArray(v)) {
    return v.length > 0 ? v.map((c) => `${c.name} × ${c.qty}`).join(' + ') : '—';
  }
  if (key === 'images' && Array.isArray(v)) return `${v.length} image${v.length === 1 ? '' : 's'}`;
  return String(v);
}

function diffSummary(before, after) {
  if (!before) return `New product: ${after.name} (${formatPrice(after.price)})`;
  const parts = [];
  const keys = [
    'name', 'category', 'sport', 'price', 'oldPrice', 'rating', 'reviews', 'badge', 'description',
    'image', 'images', 'stock', 'costPrice',
    'offerPrice', 'offerLabel', 'offerStart', 'offerEnd', 'discountPercent',
    'bogoBuyQty', 'bogoGetQty', 'comboWithId', 'comboWithName', 'comboPrice', 'comboItems',
  ];
  for (const key of keys) {
    const a = before[key];
    const b = after[key];
    const sa = Array.isArray(a) ? JSON.stringify(a) : String(a ?? '');
    const sb = Array.isArray(b) ? JSON.stringify(b) : String(b ?? '');
    if (sa !== sb) parts.push(`${key}: ${fmtVal(key, a)} → ${fmtVal(key, b)}`);
  }
  return parts.length > 0 ? parts.join('; ') : 'No field changes';
}

export default function ManagerDashboard({ mode = 'request' }) {
  const direct = mode === 'direct';
  const { user, role, logout } = useAuth();
  const [products, setProducts] = useState(localProducts);
  const [orders, setOrders] = useState([]);
  const [movements, setMovements] = useState([]);
  const [dailySales, setDailySales] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  // Daily sales = individual manual sale entries (New Sale flow) + auto online summary.
  const [dailyDate, setDailyDate] = useState(todayKey());
  const [manualSales, setManualSales] = useState([]); // all saved manual sales (sales collection)
  const [storedCustomers, setStoredCustomers] = useState([]);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [saleForm, setSaleForm] = useState({ buyerName: '', phone: '', email: '', note: '' });
  const [saleItems, setSaleItems] = useState([{ productId: '', qty: '1', price: '' }]);
  const [editingSaleId, setEditingSaleId] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null); // {docId|null, name, phone, email}
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('products');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [editId, setEditId] = useState('new');
  const [form, setForm] = useState(emptyForm);
  const [imageFiles, setImageFiles] = useState([]);
  const [comboItems, setComboItems] = useState([]); // [{productId, qty}] for combo products
  const [busy, setBusy] = useState(false);

  const [buy, setBuy] = useState({ productId: '', qty: '', costPrice: '', supplier: '', date: todayKey() });

  const reload = useCallback(async () => {
    const [fetchedProducts, fetchedOrders, fetchedMovements, fetchedDaily, fetchedSales, fetchedCustomers] =
      await Promise.all([
        fetchProducts({ includePrivate: true }).catch(() => null),
        fetchAllOrders().catch(() => []),
        fetchStockMovements().catch(() => []),
        fetchDailySales().catch(() => []),
        fetchManualSales().catch(() => []),
        fetchCustomers().catch(() => []),
      ]);
    if (fetchedProducts && fetchedProducts.length > 0) setProducts(fetchedProducts);
    setOrders(fetchedOrders);
    setMovements(fetchedMovements);
    setDailySales(fetchedDaily);
    setManualSales(fetchedSales);
    setStoredCustomers(fetchedCustomers);
    if (!direct && user) {
      setMyRequests(await fetchMyRequests(user.uid).catch(() => []));
    }
    setLoading(false);
  }, [direct, user]);

  useEffect(() => {
    reload();
  }, [reload]);

  const productById = useMemo(() => new Map(products.map((p) => [String(p.id), p])), [products]);

  const selectForEdit = (id) => {
    setEditId(id);
    setImageFiles([]);
    setComboItems([]);
    if (id === 'new') {
      setForm(emptyForm);
      return;
    }
    const p = productById.get(String(id));
    if (!p) return;
    setForm({
      name: p.name || '', category: p.category || 'Apparel', sport: p.sport || 'Training',
      price: String(p.price ?? ''), oldPrice: p.oldPrice ? String(p.oldPrice) : '',
      rating: String(p.rating ?? 4.5), reviews: String(p.reviews ?? 0),
      badge: p.badge || '', description: p.description || '',
      stock: typeof p.stock === 'number' ? String(p.stock) : '', costPrice: p.costPrice ? String(p.costPrice) : '',
      offerPrice: p.offerPrice ? String(p.offerPrice) : '',
      offerLabel: p.offerLabel || '', offerStart: p.offerStart || '', offerEnd: p.offerEnd || '',
      discountPercent: p.discountPercent ? String(p.discountPercent) : '',
      bogoBuyQty: p.bogoBuyQty ? String(p.bogoBuyQty) : '',
      bogoGetQty: p.bogoGetQty ? String(p.bogoGetQty) : '',
      comboWithId: p.comboWithId ? String(p.comboWithId).replaceAll('-', '') : '',
      comboPrice: p.comboPrice ? String(p.comboPrice) : '',
      imagesText: (Array.isArray(p.images) && p.images.length > 0 ? p.images : p.image ? [p.image] : []).join('\n'),
    });
    setComboItems(
      (Array.isArray(p.comboItems) ? p.comboItems : []).map((c) => ({
        productId: String(c.productId ?? c.id ?? '').replaceAll('-', ''),
        qty: String(c.qty ?? 1),
      }))
    );
  };

  const setField = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const submitProduct = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!form.name.trim() || !(Number(form.price) > 0)) {
      setError('Product name and a valid price are required.');
      return;
    }
    if (Number(form.offerPrice) > 0 && Number(form.offerPrice) >= Number(form.price)) {
      setError('Offer price must be less than the selling price.');
      return;
    }
    if (form.offerStart && form.offerEnd && form.offerEnd < form.offerStart) {
      setError('Offer end date must be after the start date.');
      return;
    }
    if ((Number(form.discountPercent) || 0) > 90) {
      setError('Discount cannot be more than 90%.');
      return;
    }
    if (form.comboWithId && !(Number(form.comboPrice) > 0)) {
      setError('Enter the combo price (both products together) for the combo partner.');
      return;
    }
    if (form.comboWithId && comboItems.some((r) => r.productId)) {
      setError('A product can be a combo bundle OR have a combo partner offer — not both. Remove one.');
      return;
    }
    const nestedCombo = [
      ...(form.comboWithId ? [form.comboWithId] : []),
      ...comboItems.map((r) => r.productId).filter(Boolean),
    ].find((pid) => {
      const p = productById.get(String(pid));
      return p && Array.isArray(p.comboItems) && p.comboItems.length > 0;
    });
    if (nestedCombo) {
      setError('Combos cannot contain other combos. Pick plain products as components/partners.');
      return;
    }
    if (editId !== 'new' && !/^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{32})$/i.test(String(editId))) {
      setError('This product exists only in local demo data (no database ID yet). Run: npm run seed — then reload this page and edit it here.');
      return;
    }
    const comboRefs = [
      ...(form.comboWithId ? [form.comboWithId] : []),
      ...comboItems.map((r) => r.productId).filter(Boolean),
    ];
    if (comboRefs.some((id) => !/^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{32})$/i.test(String(id)))) {
      setError('Combo references point to local demo products (no database IDs yet). Run: npm run seed — then reload and set the combo again.');
      return;
    }
    setBusy(true);
    try {
      // Images: uploaded files first (primary), then pasted URLs/paths, de-duplicated.
      const uploaded = [];
      for (const file of imageFiles) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        try {
          uploaded.push(await uploadProductImage(file, `products/${Date.now()}-${safeName}`));
        } catch (uploadErr) {
          // Storage is an optional later upgrade; never block the request on it.
          console.warn('[manager] photo upload failed:', uploadErr);
          throw new Error(
            'Photo upload needs Firebase Storage, which is not set up yet. ' +
              'Paste image URLs or /products/... paths in the images box instead, clear the chosen files, and submit again.'
          );
        }
      }
      const pasted = form.imagesText.split('\n').map((s) => s.trim()).filter(Boolean);
      const images = [...uploaded, ...pasted.filter((u) => !uploaded.includes(u))];
      if (images.length === 0) throw new Error('Add at least one photo (upload files or paste image URLs/paths).');

      const isNew = editId === 'new';
      const id = isNew ? crypto.randomUUID() : editId;
      const before = isNew ? null : productById.get(String(editId)) || null;

      const comboResolved = comboItems
        .map((row) => {
          const partner = productById.get(String(row.productId));
          return partner
            ? { productId: row.productId, name: partner.name, qty: Math.max(1, Number(row.qty) || 1), price: effectivePrice(partner) }
            : null;
        })
        .filter(Boolean);

      const comboPartner = form.comboWithId ? productById.get(String(form.comboWithId)) : null;
      const hasComboOffer = Boolean(comboPartner && Number(form.comboPrice) > 0);

      // Optional fields are written as null when cleared so owner-approved
      // updates actually remove old offers/badges (merge writes keep absent fields).
      const payload = {
        id,
        name: form.name.trim(),
        category: form.category,
        sport: form.sport.trim() || 'Training',
        price: Number(form.price),
        oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
        rating: Number(form.rating) || 0,
        reviews: Number(form.reviews) || 0,
        badge: form.badge || null,
        description: form.description.trim(),
        image: images[0],
        images,
        // Blank stock = leave untracked (null); blank cost = omit (preserves stored cost).
        stock: form.stock === '' ? null : Math.max(0, Math.floor(Number(form.stock) || 0)),
        ...(form.costPrice === '' ? {} : { costPrice: Math.max(0, Math.round(Number(form.costPrice) || 0)) }),
        offerPrice: Number(form.offerPrice) > 0 ? Number(form.offerPrice) : null,
        offerLabel: Number(form.offerPrice) > 0 ? (form.offerLabel.trim() || 'Special offer') : null,
        offerStart: Number(form.offerPrice) > 0 && form.offerStart ? form.offerStart : null,
        offerEnd: Number(form.offerPrice) > 0 && form.offerEnd ? form.offerEnd : null,
        discountPercent: Math.min(90, Math.max(0, Number(form.discountPercent) || 0)),
        bogoBuyQty: Math.max(0, Math.floor(Number(form.bogoBuyQty) || 0)),
        bogoGetQty: Math.max(0, Math.floor(Number(form.bogoGetQty) || 0)),
        comboWithId: hasComboOffer ? form.comboWithId : null,
        comboWithName: hasComboOffer ? comboPartner.name : null,
        comboWithImage: hasComboOffer ? comboPartner.image : null,
        comboWithCategory: hasComboOffer ? comboPartner.category : null,
        comboPrice: hasComboOffer ? Number(form.comboPrice) : null,
        comboItems: comboResolved.length > 0 ? comboResolved : [],
      };

      if (direct) {
        await saveProductDirect(payload);
        setMessage(isNew ? `Created “${payload.name}”.` : `Updated “${payload.name}”.`);
      } else {
        await createRequest({
          type: isNew ? 'create' : 'update',
          productId: id,
          product: payload,
          before,
          summary: diffSummary(before, payload),
          requestedBy: user.uid,
          requestedByEmail: user.email,
        });
        setMessage('Request sent to the owner. It goes live after approval.');
      }
      setImageFiles([]);
      await reload();
    } catch (err) {
      console.warn('[manager] product submit failed:', err);
      setError(err.message || 'Could not save. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const requestDelete = async () => {
    const product = productById.get(String(editId));
    if (!product) return;
    if (!window.confirm(`Delete “${product.name}”${direct ? '' : '? This sends a delete request to the owner.'}`)) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (direct) {
        await deleteProductDirect(product.id);
        setMessage(`Deleted “${product.name}”.`);
      } else {
        await createRequest({
          type: 'delete',
          productId: product.id,
          before: product,
          summary: `Delete product: ${product.name}`,
          requestedBy: user.uid,
          requestedByEmail: user.email,
        });
        setMessage('Delete request sent to the owner.');
      }
      selectForEdit('new');
      await reload();
    } catch (err) {
      setError(err.message || 'Could not delete. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const submitBuy = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const product = productById.get(String(buy.productId));
    const qty = Number(buy.qty);
    const costPrice = Number(buy.costPrice);
    if (!product || !(qty > 0) || !(costPrice >= 0)) {
      setError('Select a product and enter a valid quantity and cost price.');
      return;
    }
    setBusy(true);
    try {
      const buyPayload = {
        productId: product.id, qty, costPrice,
        supplier: buy.supplier.trim(), date: buy.date,
      };
      if (direct) {
        await recordBuyDirect(buyPayload, product.name);
        setMessage(`Stock added: ${qty} × ${product.name}.`);
      } else {
        await createRequest({
          type: 'buy',
          productId: product.id,
          buy: buyPayload,
          summaryProductName: product.name,
          summary: `Buy stock: ${qty} × ${product.name} @ ${formatPrice(costPrice)}${buy.supplier.trim() ? ` from ${buy.supplier.trim()}` : ''}`,
          requestedBy: user.uid,
          requestedByEmail: user.email,
        });
        setMessage('Buy request sent to the owner for approval.');
      }
      setBuy((prev) => ({ ...prev, qty: '', costPrice: '', supplier: '' }));
      await reload();
    } catch (err) {
      setError(err.message || 'Could not record the buy. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // Auto online summary for the selected date from website orders.
  const onlineSummary = useMemo(() => {
    const todays = orders.filter(
      (o) => o.status !== 'cancelled' && dateKeyOf(o.createdAt) === dailyDate
    );
    return {
      total: todays.reduce((s, o) => s + (o.total || 0), 0),
      count: todays.length,
    };
  }, [orders, dailyDate]);

  const salesForDate = useMemo(
    () => manualSales.filter((s) => s.date === dailyDate),
    [manualSales, dailyDate]
  );
  const activeSalesForDate = useMemo(
    () => salesForDate.filter((s) => s.status !== 'rejected'),
    [salesForDate]
  );
  const manualTotalForDate = useMemo(
    () => activeSalesForDate.reduce((s, sItem) => s + (sItem.total || 0), 0),
    [activeSalesForDate]
  );
  // Latest day-batch report for the selected date (list is sorted newest first).
  const latestReportForDate = useMemo(
    () => dailySales.find((d) => d.date === dailyDate) || null,
    [dailySales, dailyDate]
  );
  const dayLocked =
    latestReportForDate?.status === 'pending' || latestReportForDate?.status === 'approved';

  const saleFormTotal = useMemo(
    () =>
      saleItems.reduce((sum, item) => {
        const qty = Number(item.qty) || 0;
        const price = Number(item.price) || 0;
        return sum + qty * price;
      }, 0),
    [saleItems]
  );

  const updateSaleItem = (index, field, value) => {
    setSaleItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        if (field === 'productId') {
          const product = productById.get(String(value));
          return { ...item, productId: value, price: product ? String(effectivePrice(product)) : item.price };
        }
        return { ...item, [field]: value };
      })
    );
  };

  const millisOf = (v) => (v instanceof Date ? v.getTime() : v?.toMillis?.() || 0);

  // Merged customer list for the Customers tab: stored records (from manual sales,
  // keyed by WhatsApp phone) merged with website-order customers (by phone when
  // the order captured one, else by email) so one person appears once.
  const customersMerged = useMemo(() => {
    const byKey = new Map();
    const ensure = (key) => {
      const k = String(key || '').trim().toLowerCase();
      if (!byKey.has(k)) {
        byKey.set(k, {
          key: k, docId: null, name: '', phone: '', email: k.includes('@') ? k : '',
          totalSpent: 0, purchaseCount: 0, lastPurchaseAt: null,
        });
      }
      return byKey.get(k);
    };

    for (const order of orders) {
      if (order.status === 'cancelled') continue;
      const orderPhone = normalizePhone(order.phone);
      const orderEmail = (order.email || '').trim().toLowerCase();
      if (!orderPhone && !orderEmail) continue;
      const row = ensure(orderPhone || orderEmail);
      if (orderPhone) row.phone = orderPhone;
      if (orderEmail) row.email = orderEmail;
      row.name = `${order.firstName || ''} ${order.lastName || ''}`.trim() || row.name;
      row.totalSpent += order.total || 0;
      row.purchaseCount += 1;
      const when = millisOf(order.createdAt);
      if (!row.lastPurchaseAt || when > millisOf(row.lastPurchaseAt)) row.lastPurchaseAt = order.createdAt;
    }

    const merged = new Map(byKey);
    for (const stored of storedCustomers) {
      const emailKey = (stored.email || '').trim().toLowerCase();
      const phoneKey = stored.phone && !String(stored.phone).startsWith('email:')
        ? normalizePhone(stored.phone)
        : '';
      const existing =
        (phoneKey && [...merged.values()].find((r) => r.phone && normalizePhone(r.phone) === phoneKey)) ||
        (emailKey && [...merged.values()].find((r) => r.email === emailKey)) ||
        null;
      const row = existing || {
        key: emailKey || phoneKey, docId: stored.docId, name: stored.name || '', phone: phoneKey,
        email: emailKey, totalSpent: 0, purchaseCount: 0, lastPurchaseAt: null,
      };
      row.docId = stored.docId;
      if (stored.name) row.name = stored.name;
      if (phoneKey) row.phone = phoneKey;
      if (emailKey) row.email = emailKey;
      row.totalSpent += stored.totalSpent || 0;
      row.purchaseCount += stored.purchaseCount || 0;
      const when = millisOf(stored.lastPurchaseAt);
      if (!row.lastPurchaseAt || when > millisOf(row.lastPurchaseAt)) row.lastPurchaseAt = stored.lastPurchaseAt;
      merged.set(row.key, row);
    }

    // Stored customers with no email at all (phone-only from sales).
    const noneEmail = storedCustomers.filter((s) => !s.email);
    const list = [...merged.values()];
    noneEmail.forEach((stored) => {
      if (!list.some((r) => r.docId === stored.docId)) {
        list.push({
          key: stored.docId, docId: stored.docId, name: stored.name || '',
          phone: stored.phone && !String(stored.phone).startsWith('email:') ? normalizePhone(stored.phone) : '', email: '',
          totalSpent: stored.totalSpent || 0, purchaseCount: stored.purchaseCount || 0,
          lastPurchaseAt: stored.lastPurchaseAt || null,
        });
      }
    });

    return list.sort(
      (a, b) => millisOf(b.lastPurchaseAt) - millisOf(a.lastPurchaseAt)
    );
  }, [storedCustomers, orders]);

  const submitSale = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const buyerName = saleForm.buyerName.trim();
    const phoneDigits = normalizePhone(saleForm.phone);
    if (!buyerName || phoneDigits.length < 10) {
      setError('Buyer name and a valid WhatsApp phone number are required.');
      return;
    }
    const items = saleItems
      .map((item) => {
        const product = productById.get(String(item.productId));
        return {
          productId: item.productId,
          name: product?.name || '',
          qty: Math.max(0, Number(item.qty) || 0),
          price: Math.max(0, Number(item.price) || 0),
        };
      })
      .filter((item) => item.productId && item.qty > 0);
    if (items.length === 0) {
      setError('Add at least one product with quantity greater than 0.');
      return;
    }
    // Stock check for tracked products, accounting for other not-yet-approved
    // sales that will deduct stock when their day is approved.
    const oldSale = editingSaleId ? manualSales.find((s) => s.docId === editingSaleId) : null;
    const pendingById = new Map();
    manualSales.forEach((s) => {
      if (s.docId === editingSaleId) return;
      if (s.status === 'unsubmitted' || s.status === 'submitted') {
        (s.items || []).forEach((it) => {
          pendingById.set(String(it.productId), (pendingById.get(String(it.productId)) || 0) + (it.qty || 0));
        });
      }
    });
    if (items.some((item) => !(item.price > 0))) {
      setError('Every item needs a price greater than 0. If an item is free, add a note explaining it.');
      return;
    }
    // Aggregate duplicate rows per product before comparing against availability.
    const qtyByProduct = new Map();
    items.forEach((item) => {
      qtyByProduct.set(String(item.productId), (qtyByProduct.get(String(item.productId)) || 0) + item.qty);
    });
    for (const [productId, qtySum] of qtyByProduct) {
      const product = productById.get(productId);
      if (product && isStockTracked(product)) {
        const available = product.stock - (pendingById.get(productId) || 0);
        if (qtySum > available) {
          setError(
            `Only ${Math.max(available, 0)} available for “${product.name}” (stock ${product.stock}` +
              `${pendingById.get(productId) ? `, ${pendingById.get(productId)} already in pending sales` : ''}). ` +
              'Record a buy first or reduce the quantity.'
          );
          return;
        }
      }
    }
    setBusy(true);
    try {
      const salePayload = {
        date: dailyDate,
        buyerName,
        phone: phoneDigits,
        email: saleForm.email.trim().toLowerCase(),
        items,
        note: saleForm.note.trim(),
        soldBy: user.uid,
        soldByEmail: user.email,
      };
      if (editingSaleId && oldSale) {
        await updateManualSale(editingSaleId, oldSale, salePayload);
        setMessage(`Sale updated for ${buyerName} — ${formatPrice(saleFormTotal)}.`);
      } else {
        await saveManualSale(salePayload);
        setMessage(`Sale saved for ${buyerName} — ${formatPrice(saleFormTotal)}. Pending: stock deducts when the owner approves the day.`);
      }
      setSaleForm({ buyerName: '', phone: '', email: '', note: '' });
      setSaleItems([{ productId: '', qty: '1', price: '' }]);
      setEditingSaleId(null);
      setShowSaleForm(false);
      await reload();
    } catch (err) {
      setError(err.message || 'Could not save the sale. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const startEditSale = (sale) => {
    if (dayLocked) return;
    setError('');
    setMessage('');
    setEditingSaleId(sale.docId);
    setDailyDate(sale.date || todayKey());
    setSaleForm({
      buyerName: sale.buyerName || '',
      phone: sale.phone || '',
      email: sale.email || '',
      note: sale.note || '',
    });
    setSaleItems(
      (sale.items || []).map((item) => ({
        productId: String(item.productId ?? ''),
        qty: String(item.qty ?? 1),
        price: String(item.price ?? ''),
      }))
    );
    setShowSaleForm(true);
  };

  const deleteSale = async (sale) => {
    if (!window.confirm(`Delete this sale for ${sale.buyerName}? Stock and customer totals will be restored.`)) return;
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await deleteManualSale(sale);
      if (editingSaleId === sale.docId) {
        setEditingSaleId(null);
        setShowSaleForm(false);
        setSaleForm({ buyerName: '', phone: '', email: '', note: '' });
        setSaleItems([{ productId: '', qty: '1', price: '' }]);
      }
      setMessage(`Sale for ${sale.buyerName} deleted.`);
      await reload();
    } catch (err) {
      setError(err.message || 'Could not delete the sale. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const submitDayForApproval = async () => {
    setError('');
    setMessage('');
    // Only new-flow sales (explicit unsubmitted/rejected) join a batch;
    // legacy sales without a status already deducted stock when saved.
    const submittable = salesForDate.filter(
      (s) => s.status === 'unsubmitted' || s.status === 'rejected'
    );
    if (submittable.length === 0) {
      setError('No unsubmitted sales for this date. Add a New Sale first.');
      return;
    }
    setBusy(true);
    try {
      const byProduct = new Map();
      // Populate online quantities from today's website orders so the owner's
      // per-product breakdown shows real online figures (not zeros).
      orders
        .filter((o) => o.status !== 'cancelled' && dateKeyOf(o.createdAt) === dailyDate)
        .forEach((order) => {
          (order.items || []).forEach((item) => {
            const key = String(item.id);
            const row = byProduct.get(key) || {
              productId: item.id, name: item.name, price: item.price,
              qtyOnline: 0, amountOnline: 0, qtyManual: 0, amountManual: 0, amountTotal: 0,
            };
            row.qtyOnline += item.qty || 0;
            row.amountOnline += (item.qty || 0) * (item.price || 0);
            byProduct.set(key, row);
          });
        });
      submittable.forEach((sale) => {
        (sale.items || []).forEach((item) => {
          const key = String(item.productId);
          const row = byProduct.get(key) || {
            productId: item.productId, name: item.name, price: item.price,
            qtyOnline: 0, amountOnline: 0, qtyManual: 0, amountManual: 0, amountTotal: 0,
          };
          row.qtyManual += item.qty || 0;
          row.amountManual += (item.qty || 0) * (item.price || 0);
          byProduct.set(key, row);
        });
      });
      const entries = [...byProduct.values()].map((row) => ({
        ...row,
        rateManual: row.qtyManual > 0 ? Math.round((row.amountManual / row.qtyManual) * 100) / 100 : row.price,
        amountTotal: row.amountOnline + row.amountManual,
      }));
      const manualTotal = submittable.reduce((s, sale) => s + (sale.total || 0), 0);
      await submitDailySale({
        date: dailyDate,
        totalSale: onlineSummary.total + manualTotal,
        systemTotal: onlineSummary.total,
        manualTotal,
        entries,
        saleIds: submittable.map((s) => s.docId),
        note: '',
        submittedBy: user.uid,
        submittedByEmail: user.email,
      });
      await markSalesSubmitted(submittable.map((s) => s.docId));
      setMessage(
        `Day submitted to owner — online ${formatPrice(onlineSummary.total)}, ` +
          `manual ${formatPrice(manualTotal)}. Stock deducts after approval.`
      );
      await reload();
    } catch (err) {
      setError(err.message || 'Could not submit the day for approval. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const saveCustomerEdit = async () => {
    if (!editingCustomer) return;
    setError('');
    setMessage('');
    const name = editingCustomer.name.trim();
    const phone = normalizePhone(editingCustomer.phone);
    const email = editingCustomer.email.trim().toLowerCase();
    if (!name) {
      setError('Customer name is required.');
      return;
    }
    setBusy(true);
    try {
      if (editingCustomer.docId) {
        await updateCustomer(editingCustomer.docId, { name, phone, email });
      } else {
        const docId = phone || `web-${email.replace(/[^a-zA-Z0-9]/g, '')}`;
        await saveCustomer(docId, {
          name, phone, email, totalSpent: 0, purchaseCount: 0,
        });
      }
      setMessage(`Customer “${name}” saved.`);
      setEditingCustomer(null);
      await reload();
    } catch (err) {
      setError(err.message || 'Could not save the customer. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const changeOrderStatus = async (order, status) => {
    setError('');
    try {
      await updateOrderStatus(order.id, status);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
    } catch (err) {
      setError('Could not update order status. Please try again.');
    }
  };

  if (loading) return <main className="dash-wrap"><p className="dash-loading">Loading…</p></main>;

  const Root = direct ? 'div' : 'main';
  const managerTabs = [
    { id: 'products', label: 'Products' },
    { id: 'buy', label: 'Buy stock' },
    { id: 'daily', label: 'Daily sales' },
    { id: 'customers', label: 'Customers' },
    { id: 'profit', label: 'Profit' },
    { id: 'analytics', label: 'Analytics' },
    ...(!direct ? [{ id: 'requests', label: 'My requests' }] : []),
    { id: 'orders', label: 'Orders' },
  ];
  return (
    <Root className={direct ? 'dash-embedded' : 'dash-wrap'} data-tab={tab}>
      {!direct && (
        <>
          <DashHeader
            title="Manager dashboard"
            subtitle={`${user?.email} · role: ${role} · catalog and stock changes need owner approval`}
          />
          <div className="dash-userbar">
            <button className="btn btn-ghost" onClick={logout}>Sign out</button>
          </div>
          <DashTabs tabs={managerTabs} active={tab} onChange={setTab} ariaLabel="Manager sections" />
          <div style={{ marginBottom: 18 }}>
            <ChangePassword />
          </div>
        </>
      )}

      {message && <p className="dash-success" role="status">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="dash-card dash-sec-products">
        <h2>{direct ? 'Add / edit product' : 'New product or edit existing (sends request)'}</h2>
        <div className="dash-field-row">
          <label htmlFor="edit-product">Product</label>
          <select id="edit-product" value={editId} onChange={(e) => selectForEdit(e.target.value)}>
            <option value="new">+ New product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name} — {formatPrice(p.price)}{typeof p.stock === 'number' && p.stock > 0 ? ` · stock ${p.stock}` : ''}</option>
            ))}
          </select>
          {editId !== 'new' && (
            <button type="button" className="btn btn-danger" onClick={requestDelete} disabled={busy}>
              {direct ? 'Delete product' : 'Request delete'}
            </button>
          )}
        </div>

        <form onSubmit={submitProduct} className="dash-form">
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="pf-name">Name *</label>
              <input id="pf-name" name="name" required value={form.name} onChange={setField} />
            </div>
            <div className="dash-field">
              <label htmlFor="pf-category">Category</label>
              <select id="pf-category" name="category" value={form.category} onChange={setField}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="pf-sport">Sport</label>
              <input id="pf-sport" name="sport" value={form.sport} onChange={setField} />
            </div>
            <div className="dash-field">
              <label htmlFor="pf-badge">Badge</label>
              <select id="pf-badge" name="badge" value={form.badge} onChange={setField}>
                {BADGES.map((b) => <option key={b || 'none'} value={b}>{b || 'None'}</option>)}
              </select>
            </div>
          </div>
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="pf-price">Price (₹) *</label>
              <input id="pf-price" name="price" type="number" min="1" required value={form.price} onChange={setField} />
            </div>
            <div className="dash-field">
              <label htmlFor="pf-oldprice">Old price (₹, optional)</label>
              <input id="pf-oldprice" name="oldPrice" type="number" min="0" value={form.oldPrice} onChange={setField} />
            </div>
          </div>
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="pf-rating">Rating</label>
              <input id="pf-rating" name="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={setField} />
            </div>
            <div className="dash-field">
              <label htmlFor="pf-reviews">Reviews</label>
              <input id="pf-reviews" name="reviews" type="number" min="0" value={form.reviews} onChange={setField} />
            </div>
          </div>
          <div className="dash-field">
            <label htmlFor="pf-description">Description</label>
            <textarea id="pf-description" name="description" rows="3" value={form.description} onChange={setField} />
          </div>

          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="pf-stock">Stock quantity</label>
              <input id="pf-stock" name="stock" type="number" min="0" value={form.stock} onChange={setField} />
            </div>
            <div className="dash-field">
              <label htmlFor="pf-cost">Cost / buying price (₹)</label>
              <input id="pf-cost" name="costPrice" type="number" min="0" value={form.costPrice} onChange={setField} />
            </div>
          </div>

          <h4 className="dash-subhead">Selling offer</h4>
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="pf-offerprice">Offer price (₹, optional)</label>
              <input id="pf-offerprice" name="offerPrice" type="number" min="0" value={form.offerPrice} onChange={setField} placeholder="Special price" />
            </div>
            <div className="dash-field">
              <label htmlFor="pf-discount">Discount % (optional)</label>
              <input id="pf-discount" name="discountPercent" type="number" min="0" max="90" value={form.discountPercent} onChange={setField} placeholder="e.g. 20" />
            </div>
          </div>
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="pf-offerlabel">Offer label</label>
              <input id="pf-offerlabel" name="offerLabel" value={form.offerLabel} onChange={setField} placeholder="e.g. Festival Sale" />
            </div>
            <div className="dash-field">
              <label htmlFor="pf-offerstart">Offer starts</label>
              <input id="pf-offerstart" name="offerStart" type="date" value={form.offerStart} onChange={setField} />
            </div>
            <div className="dash-field">
              <label htmlFor="pf-offerend">Offer ends</label>
              <input id="pf-offerend" name="offerEnd" type="date" value={form.offerEnd} onChange={setField} />
            </div>
          </div>
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="pf-bogo-buy">Buy X get Y free — buy qty</label>
              <input id="pf-bogo-buy" name="bogoBuyQty" type="number" min="0" value={form.bogoBuyQty} onChange={setField} placeholder="e.g. 2" />
            </div>
            <div className="dash-field">
              <label htmlFor="pf-bogo-get">Free qty per set</label>
              <input id="pf-bogo-get" name="bogoGetQty" type="number" min="0" value={form.bogoGetQty} onChange={setField} placeholder="e.g. 1" />
            </div>
          </div>

          <h4 className="dash-subhead">Combo offer on this product</h4>
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="pf-combo-with">Combo with product</label>
              <select id="pf-combo-with" name="comboWithId" value={form.comboWithId} onChange={setField}>
                <option value="">None</option>
                {products.filter((p) => String(p.id) !== String(editId)).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div className="dash-field">
              <label htmlFor="pf-combo-price">Combo price together (₹)</label>
              <input id="pf-combo-price" name="comboPrice" type="number" min="0" value={form.comboPrice} onChange={setField} placeholder="Both together" />
            </div>
          </div>

          <h4 className="dash-subhead">Make this product a combo bundle</h4>
          <p className="dash-hint">List the products included in this combo (this product then also appears in the storefront Combo offers section).</p>
          {comboItems.map((row, index) => (
            <div className="combo-row" key={index}>
              <select
                aria-label="Combo component product"
                required
                value={row.productId}
                onChange={(e) => setComboItems((prev) => prev.map((r, i) => (i === index ? { ...r, productId: e.target.value } : r)))}
              >
                <option value="">Select product…</option>
                {products.filter((p) => String(p.id) !== String(editId)).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                aria-label="Combo quantity"
                value={row.qty}
                onChange={(e) => setComboItems((prev) => prev.map((r, i) => (i === index ? { ...r, qty: e.target.value } : r)))}
              />
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setComboItems((prev) => prev.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setComboItems((prev) => [...prev, { productId: '', qty: '1' }])}
          >
            + Add combo product
          </button>

          <div className="dash-field" style={{ marginTop: 18 }}>
            <label htmlFor="pf-images">Product images — one URL or /path per line (first is main photo)</label>
            <textarea id="pf-images" name="imagesText" rows="4" value={form.imagesText} onChange={setField} placeholder={"/products/shoe-front.webp\n/products/shoe-side.webp"} />
          </div>
          <div className="dash-field">
            <label htmlFor="pf-file">Upload photos — multiple allowed (only if Firebase Storage is set up; otherwise use URLs above)</label>
            <input id="pf-file" type="file" accept="image/*" multiple onChange={(e) => setImageFiles([...(e.target.files || [])])} />
            {imageFiles.length > 0 && (
              <span className="dash-hint">
                Selected: {imageFiles.map((f) => f.name).join(', ')}
              </span>
            )}
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : direct ? (editId === 'new' ? 'Create product' : 'Save changes') : (editId === 'new' ? 'Send create request' : 'Send edit request')}
          </button>
        </form>
      </section>

      <section className="dash-card dash-sec-buy">
        <h2>{direct ? 'Buy stock (add inventory)' : 'Buy stock request'}</h2>
        <form onSubmit={submitBuy} className="dash-form">
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="buy-product">Product *</label>
              <select id="buy-product" required value={buy.productId} onChange={(e) => setBuy((p) => ({ ...p, productId: e.target.value }))}>
                <option value="">Select product…</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} — stock {typeof p.stock === 'number' ? p.stock : '—'}</option>
                ))}
              </select>
            </div>
            <div className="dash-field">
              <label htmlFor="buy-supplier">Supplier</label>
              <input id="buy-supplier" value={buy.supplier} onChange={(e) => setBuy((p) => ({ ...p, supplier: e.target.value }))} placeholder="Supplier / wholesaler name" />
            </div>
          </div>
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="buy-qty">Quantity *</label>
              <input id="buy-qty" type="number" min="1" required value={buy.qty} onChange={(e) => setBuy((p) => ({ ...p, qty: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label htmlFor="buy-cost">Cost price each (₹) *</label>
              <input id="buy-cost" type="number" min="0" required value={buy.costPrice} onChange={(e) => setBuy((p) => ({ ...p, costPrice: e.target.value }))} />
            </div>
            <div className="dash-field">
              <label htmlFor="buy-date">Date</label>
              <input id="buy-date" type="date" value={buy.date} onChange={(e) => setBuy((p) => ({ ...p, date: e.target.value }))} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : direct ? 'Add stock' : 'Send buy request'}
          </button>
        </form>
      </section>

      <section className="dash-card dash-sec-daily">
        <h2>Daily sales</h2>
        <div className="dash-field-row">
          <label htmlFor="daily-date">Date</label>
          <input
            id="daily-date"
            type="date"
            required
            value={dailyDate}
            onChange={(e) => setDailyDate(e.target.value)}
            style={{ width: 180 }}
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={dayLocked}
            title={dayLocked ? 'This day is submitted/approved — sales are locked' : undefined}
            onClick={() => {
              if (showSaleForm) setEditingSaleId(null);
              setShowSaleForm((v) => !v);
            }}
          >
            {showSaleForm ? 'Close' : '+ New Sale'}
          </button>
          {!dayLocked && (
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={submitDayForApproval}>
              Submit day for approval
            </button>
          )}
        </div>

        <div className="stat-grid" aria-label="Day summary">
          <div className="stat-card">
            <span>Online sales (auto)</span>
            <strong>{formatPrice(onlineSummary.total)}</strong>
            <p className="dash-hint">{onlineSummary.count} website order{onlineSummary.count === 1 ? '' : 's'} on {dailyDate}</p>
          </div>
          <div className="stat-card">
            <span>Manual sales</span>
            <strong>{formatPrice(manualTotalForDate)}</strong>
            <p className="dash-hint">{salesForDate.length} sale{salesForDate.length === 1 ? '' : 's'} entered</p>
          </div>
          <div className="stat-card">
            <span>Day total</span>
            <strong>{formatPrice(onlineSummary.total + manualTotalForDate)}</strong>
            <p className="dash-hint">Online + manual</p>
          </div>
        </div>

        {latestReportForDate && (
          <p className={latestReportForDate.status === 'rejected' ? 'form-error' : 'dash-success'} role="status">
            {latestReportForDate.status === 'pending' && `Day submitted — waiting for owner approval. Sales for ${dailyDate} are locked.`}
            {latestReportForDate.status === 'approved' && `Day approved by the owner — sales for ${dailyDate} are locked.`}
            {latestReportForDate.status === 'rejected' &&
              `Owner rejected this day${latestReportForDate.reviewedBy ? ` (${latestReportForDate.reviewedBy})` : ''} — edit the sales below and submit the day again.`}
          </p>
        )}

        {showSaleForm && (
          <form onSubmit={submitSale} className="dash-form sale-form">
            <h3 className="dash-subhead">{editingSaleId ? 'Edit sale' : 'New sale'}</h3>
            <div className="field-row">
              <div className="dash-field">
                <label htmlFor="sale-buyer">Buyer name *</label>
                <input id="sale-buyer" required value={saleForm.buyerName} onChange={(e) => setSaleForm((p) => ({ ...p, buyerName: e.target.value }))} placeholder="Customer full name" />
              </div>
              <div className="dash-field">
                <label htmlFor="sale-phone">WhatsApp phone *</label>
                <input id="sale-phone" type="tel" inputMode="tel" required value={saleForm.phone} onChange={(e) => setSaleForm((p) => ({ ...p, phone: e.target.value }))} placeholder="98XXXXXXXX" />
              </div>
            </div>
            <div className="field-row">
              <div className="dash-field">
                <label htmlFor="sale-email">Email (optional)</label>
                <input id="sale-email" type="email" value={saleForm.email} onChange={(e) => setSaleForm((p) => ({ ...p, email: e.target.value }))} placeholder="customer@example.com" />
              </div>
              <div className="dash-field">
                <label htmlFor="sale-note">Note (optional)</label>
                <input id="sale-note" value={saleForm.note} onChange={(e) => setSaleForm((p) => ({ ...p, note: e.target.value }))} placeholder="e.g. paid by UPI" />
              </div>
            </div>

            <h4 className="dash-subhead">Products bought</h4>
            {saleItems.map((item, index) => (
              <div className="sale-item-row" key={index}>
                <select
                  aria-label="Product"
                  required
                  value={item.productId}
                  onChange={(e) => updateSaleItem(index, 'productId', e.target.value)}
                >
                  <option value="">Select product…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} — {formatPrice(p.price)}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  step="1"
                  aria-label="Quantity"
                  value={item.qty}
                  onChange={(e) => updateSaleItem(index, 'qty', e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  step="any"
                  aria-label="Price per piece"
                  value={item.price}
                  placeholder="Price ₹"
                  onChange={(e) => updateSaleItem(index, 'price', e.target.value)}
                />
                <span className="sale-item-amount">
                  {formatPrice((Number(item.qty) || 0) * (Number(item.price) || 0))}
                </span>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={saleItems.length === 1}
                  onClick={() => setSaleItems((prev) => prev.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setSaleItems((prev) => [...prev, { productId: '', qty: '1', price: '' }])}
            >
              + Add product
            </button>

            <p className="sale-total">Sale total: <strong>{formatPrice(saleFormTotal)}</strong></p>
            <div className="request-actions">
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Saving…' : editingSaleId ? 'Update sale' : '✓ Sold — save sale'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setShowSaleForm(false);
                  setEditingSaleId(null);
                  setSaleForm({ buyerName: '', phone: '', email: '', note: '' });
                  setSaleItems([{ productId: '', qty: '1', price: '' }]);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <h3 className="dash-subhead">Manual sales — {dailyDate}</h3>
        {salesForDate.length === 0 ? (
          <EmptyState>No manual sales entered for this date yet. Use “+ New Sale” to record a buyer sale.</EmptyState>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Buyer</th><th>Items</th><th>Total</th><th>Status</th><th>Time</th><th>WhatsApp</th><th>Actions</th></tr></thead>
              <tbody>
                {salesForDate.map((sale) => {
                  const wa = whatsappLink(sale.phone, sale.buyerName);
                  return (
                    <tr key={sale.docId}>
                      <td>{sale.buyerName}<br /><span className="dash-hint">{sale.phone}{sale.email ? ` · ${sale.email}` : ''}</span></td>
                      <td>
                        <ul className="order-items">
                          {(sale.items || []).map((item, i) => (
                            <li key={i}>{item.name} × {item.qty} — {formatPrice(item.price * item.qty)}</li>
                          ))}
                        </ul>
                      </td>
                      <td>{formatPrice(sale.total || 0)}</td>
                      <td><StatusBadge status={sale.status || 'approved'} /></td>
                      <td>{formatDate(sale.createdAt)}</td>
                      <td>
                        {wa ? (
                          <a className="btn btn-whatsapp" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
                        ) : '—'}
                      </td>
                      <td>
                        {!dayLocked && sale.status !== 'submitted' ? (
                          <span className="cust-actions">
                            <button type="button" className="btn btn-ghost" onClick={() => startEditSale(sale)}>Edit</button>
                            <button type="button" className="btn btn-danger" disabled={busy} onClick={() => deleteSale(sale)}>Delete</button>
                          </span>
                        ) : (
                          <span className="dash-hint">Locked</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dash-card dash-sec-customers">
        <h2>Customers</h2>
        <p className="dash-hint">
          Customer records live here in the manager portal. They are built automatically from
          manual sales (by WhatsApp number) and website orders (by email); totals combine both.
          Use WhatsApp to connect with a customer directly.
        </p>

        {editingCustomer && (
          <div className="dash-form customer-edit">
            <div className="field-row">
              <div className="dash-field">
                <label htmlFor="cust-name">Name</label>
                <input id="cust-name" value={editingCustomer.name} onChange={(e) => setEditingCustomer((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="dash-field">
                <label htmlFor="cust-phone">WhatsApp phone</label>
                <input id="cust-phone" value={editingCustomer.phone} onChange={(e) => setEditingCustomer((p) => ({ ...p, phone: e.target.value }))} placeholder="98XXXXXXXX" />
              </div>
              <div className="dash-field">
                <label htmlFor="cust-email">Email</label>
                <input id="cust-email" type="email" value={editingCustomer.email} onChange={(e) => setEditingCustomer((p) => ({ ...p, email: e.target.value }))} />
              </div>
            </div>
            <div className="request-actions">
              <button type="button" className="btn btn-primary" disabled={busy} onClick={saveCustomerEdit}>
                {busy ? 'Saving…' : 'Save customer'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setEditingCustomer(null)}>Cancel</button>
            </div>
          </div>
        )}

        {customersMerged.length === 0 ? (
          <EmptyState>No customers yet. Buyers from manual sales and website orders will appear here.</EmptyState>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Customer</th><th>WhatsApp</th><th>Purchases</th><th>Total spent</th><th>Last purchase</th><th>Actions</th></tr></thead>
              <tbody>
                {customersMerged.map((c) => {
                  const wa = whatsappLink(c.phone, c.name);
                  return (
                    <tr key={c.docId || c.key}>
                      <td>{c.name || '—'}<br /><span className="dash-hint">{c.email || ''}</span></td>
                      <td>{c.phone ? `+${c.phone}` : '—'}</td>
                      <td>{c.purchaseCount}</td>
                      <td>{formatPrice(c.totalSpent)}</td>
                      <td>{formatDate(c.lastPurchaseAt)}</td>
                      <td>
                        <span className="cust-actions">
                          {wa && <a className="btn btn-whatsapp" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>}
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => setEditingCustomer({ docId: c.docId || null, name: c.name || '', phone: c.phone || '', email: c.email || '' })}
                          >
                            Edit
                          </button>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dash-card dash-sec-profit">
        <h2>Buying price, selling price &amp; profit</h2>
        <ProfitTable products={products} orders={orders} movements={movements} dailySales={dailySales} />
      </section>

      <section className="dash-card dash-sec-analytics">
        <h2>Analytics</h2>
        <AnalyticsPanel products={products} orders={orders} movements={movements} manualSales={manualSales} />
      </section>

      {!direct && (
        <section className="dash-card dash-sec-requests">
          <h2>My requests</h2>
          {myRequests.length === 0 ? (
            <EmptyState>No requests sent yet.</EmptyState>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>Date</th><th>Request</th><th>Status</th><th>Reviewed by</th></tr></thead>
                <tbody>
                  {myRequests.map((r) => (
                    <tr key={r.docId}>
                      <td>{formatDate(r.createdAt)}</td>
                      <td>{r.summary}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>{r.reviewedBy || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section className="dash-card dash-sec-orders">
        <h2>Orders</h2>
        {orders.length === 0 ? (
          <EmptyState>No orders yet.</EmptyState>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}<br /><span className="dash-hint">{formatDate(order.createdAt)}</span></td>
                    <td>{order.firstName || ''} {order.lastName || ''}<br /><span className="dash-hint">{order.email}{order.paymentMethod ? ` · ${order.paymentMethod}` : ''}</span></td>
                    <td><OrderItems items={order.items} /></td>
                    <td>{formatPrice(order.total ?? 0)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                      <select
                        aria-label={`Status for order ${order.id}`}
                        className="status-select"
                        value={order.status || 'placed'}
                        onChange={(e) => changeOrderStatus(order, e.target.value)}
                      >
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Root>
  );
}
