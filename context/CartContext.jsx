'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { effectivePrice, isStockTracked } from '../utils/pricing';

// Max paid quantity for tracked stock, accounting for BOGO free units that also ship.
function cartCapFor(product) {
  if (!isStockTracked(product)) return 99;
  if (Array.isArray(product.comboItems) && product.comboItems.length > 0) return 99; // validated at checkout per component
  let cap = Math.max(product.stock, 0);
  const buy = Number(product.bogoBuyQty) || 0;
  const get = Number(product.bogoGetQty) || 0;
  if (buy > 0 && get > 0) {
    while (cap > 0 && cap + Math.floor(cap / buy) * get > product.stock) cap -= 1;
  }
  return cap;
}

const STORAGE_KEY = 'jai-sportswear-cart';
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Drop malformed entries (e.g. from an older app version) instead of
          // letting undefined price/qty poison the totals with NaN.
          setItems(
            parsed.filter(
              (item) =>
                item &&
                typeof item.id !== 'undefined' &&
                typeof item.name === 'string' &&
                (typeof item.image === 'string' || item.image == null) &&
                Number.isFinite(item.price) &&
                Number.isFinite(item.qty) &&
                item.qty > 0
            )
          );
        }
      }
    } catch (e) {
      // Ignore malformed storage data.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        // Storage full/unavailable: cart still works in-memory for this session.
      }
    }
  }, [items, hydrated]);

  const addToCart = useCallback((product, size = '') => {
    const key = `${product.id}-${size}`;
    // Never let the cart hold more than tracked stock (untracked products are uncapped here;
    // checkout re-validates against fresh stock).
    const stockCap = cartCapFor(product);
    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        if (existing.qty >= stockCap) return prev;
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      if (stockCap < 1) return prev;
      return [
        ...prev,
        {
          key,
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          size,
          qty: 1,
          // Snapshots used at checkout for stock deduction / free-unit maths.
          comboItems: Array.isArray(product.comboItems) ? product.comboItems : undefined,
          bogoBuyQty: Number(product.bogoBuyQty) || 0,
          bogoGetQty: Number(product.bogoGetQty) || 0,
          stockCap: cartCapFor(product),
        },
      ];
    });
  }, []);

  const updateQty = useCallback((key, qty) => {
    setItems((prev) => {
      const item = prev.find((i) => i.key === key);
      const cap = typeof item?.stockCap === 'number' ? item.stockCap : 99;
      const clamped = Math.min(Math.max(Math.floor(qty) || 0, 0), cap);
      return clamped <= 0
        ? prev.filter((i) => i.key !== key)
        : prev.map((i) => (i.key === key ? { ...i, qty: clamped } : i));
    });
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  // Re-price the cart against the current catalog: refreshes offer prices,
  // combo/BOGO snapshots and stock caps, and drops products that no longer exist.
  const syncWithCatalog = useCallback((catalog) => {
    if (!Array.isArray(catalog) || catalog.length === 0) return;
    const byId = new Map(catalog.map((p) => [String(p.id), p]));
    setItems((prev) =>
      prev
        .map((item) => {
          // Fall back to the deterministic seed UUID for legacy numeric local IDs,
          // so carts saved before seeding map onto the seeded database products.
          const numericId = Number(item.id);
          const dashedSeedId =
            Number.isInteger(numericId) && numericId > 0
              ? `00000000-0000-4000-8000-${String(numericId).padStart(12, '0')}`
              : null;
          const product =
            byId.get(String(item.id)) ||
            (dashedSeedId
              ? byId.get(dashedSeedId) || byId.get(dashedSeedId.replaceAll('-', ''))
              : null);
          if (!product) return null;
          const cap = cartCapFor(product);
          if (cap < 1) return null;
          return {
            ...item,
            id: product.id,
            key: `${product.id}-${item.size || ''}`,
            name: product.name,
            image: product.image,
            price: effectivePrice(product),
            comboItems: Array.isArray(product.comboItems) ? product.comboItems : undefined,
            bogoBuyQty: Number(product.bogoBuyQty) || 0,
            bogoGetQty: Number(product.bogoGetQty) || 0,
            stockCap: cap,
            qty: Math.min(item.qty, cap),
          };
        })
        .filter(Boolean)
    );
  }, []);

  const value = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    return {
      items,
      count,
      subtotal,
      hydrated,
      addToCart,
      updateQty,
      removeItem,
      clearCart,
      syncWithCatalog,
    };
  }, [items, addToCart, updateQty, removeItem, clearCart, syncWithCatalog]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
