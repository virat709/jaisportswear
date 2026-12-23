'use client';

import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { CheckIcon, CloseIcon, ShieldIcon } from './Icons';
import { formatPrice, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../utils/formatPrice';
import { fetchProducts, saveOrder } from '../lib/shopData';
import { products as localProducts } from '../data/products';
import { useAuth } from '../context/AuthContext';
import { bogoFreeUnits, isStockTracked } from '../utils/pricing';

const initialForm = {
  email: '', firstName: '', lastName: '', address: '',
  city: '', zip: '', card: '', expiry: '', cvc: '',
};

export default function CheckoutModal({ open, onClose }) {
  const { items, count, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [placed, setPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setPlaced(false);
      setError('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isEmpty = items.length === 0;
  const shipping = isEmpty || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  const update = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (isEmpty) {
      setError('Your cart is empty. Add items before checking out.');
      return;
    }
    const required = ['email', 'firstName', 'lastName', 'address', 'city', 'zip', 'card', 'expiry', 'cvc'];
    if (required.some((field) => !form[field].trim())) {
      setError('Please fill in all fields to complete your order.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    const cardDigits = form.card.replace(/\D/g, '');
    if (cardDigits.length < 12 || cardDigits.length > 19) {
      setError('Please enter a valid card number.');
      return;
    }
    if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(form.expiry.trim())) {
      setError('Please enter card expiry as MM / YY.');
      return;
    }
    if (!/^\d{3,4}$/.test(form.cvc.trim())) {
      setError('Please enter a valid CVC.');
      return;
    }

    // Stock check against the freshest catalog available (prevents overselling
    // tracked stock, incl. combo components and BOGO free units).
    const catalog = (await fetchProducts().catch(() => null)) || localProducts;
    const byId = new Map(catalog.map((p) => [String(p.id), p]));
    const requiredStock = new Map();
    for (const item of items) {
      if (Array.isArray(item.comboItems) && item.comboItems.length > 0) {
        item.comboItems.forEach((comp) => {
          const need = (Number(comp.qty) || 0) * (item.qty || 0);
          requiredStock.set(String(comp.productId), (requiredStock.get(String(comp.productId)) || 0) + need);
        });
      } else {
        requiredStock.set(
          String(item.id),
          (requiredStock.get(String(item.id)) || 0) + item.qty + bogoFreeUnits(item, item.qty)
        );
      }
    }
    for (const [productId, need] of requiredStock) {
      const product = byId.get(productId);
      if (product && isStockTracked(product) && need > product.stock) {
        setError(
          `Sorry, only ${Math.max(product.stock, 0)} left in stock for “${product.name}”. ` +
            'Please reduce the quantity in your cart.'
        );
        return;
      }
    }

    setError('');
    if (submitting) return;
    setSubmitting(true);
    const newOrderNumber = `JS-${Date.now().toString(36).toUpperCase()}${Math.floor(10 + Math.random() * 90)}`;
    setOrderNumber(newOrderNumber);
    try {
      // NOTE: card/expiry/cvc are deliberately NOT saved — never store raw card
      // numbers in Firestore. A real payment gateway (Razorpay/Stripe) must
      // tokenise payment details; this demo form only validates their shape.
      await saveOrder({
        orderNumber: newOrderNumber,
        customerUid: user?.uid || null,
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        zip: form.zip.trim(),
        items,
        subtotal,
        shipping,
        total,
      });
    } catch (err) {
      // Never fake success: keep the cart intact and let the customer retry.
      console.warn('[checkout] could not save order to Firestore:', err);
      setError('Could not place your order due to a network problem. Your cart is saved — please try again.');
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
    setPlaced(true);
    clearCart();
  };

  const close = () => {
    setForm(initialForm);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={close} aria-label="Close checkout"><CloseIcon /></button>

        {placed ? (
          <div className="order-success">
            <div className="success-check"><CheckIcon width={36} height={36} /></div>
            <h2>Order placed!</h2>
            <p>Thanks for shopping with Jai Sportswear. A confirmation has been sent to <strong>{form.email}</strong>.</p>
            <p className="order-number">Order #{orderNumber}</p>
            <button className="btn btn-primary" onClick={close}>Back to shopping</button>
          </div>
        ) : (
          <>
            <div className="checkout-head">
              <h2>Checkout</h2>
              <span><ShieldIcon width={16} height={16} /> Secure checkout</span>
            </div>
            <form onSubmit={submit} className="checkout-form">
              <fieldset>
                <legend>Contact &amp; delivery</legend>
                <input type="email" name="email" aria-label="Email address" placeholder="Email address" required value={form.email} onChange={update} />
                <div className="field-row">
                  <input name="firstName" aria-label="First name" placeholder="First name" required value={form.firstName} onChange={update} />
                  <input name="lastName" aria-label="Last name" placeholder="Last name" required value={form.lastName} onChange={update} />
                </div>
                <input name="address" aria-label="Street address" placeholder="Street address" required value={form.address} onChange={update} />
                <div className="field-row">
                  <input name="city" aria-label="City" placeholder="City" required value={form.city} onChange={update} />
                  <input name="zip" aria-label="ZIP / Postal code" placeholder="ZIP / Postal code" required value={form.zip} onChange={update} />
                </div>
              </fieldset>
              <fieldset>
                <legend>Payment</legend>
                <input name="card" aria-label="Card number" placeholder="Card number" inputMode="numeric" autoComplete="cc-number" required value={form.card} onChange={update} />
                <div className="field-row">
                  <input name="expiry" aria-label="Card expiry month and year" placeholder="MM / YY" inputMode="numeric" autoComplete="cc-exp" required value={form.expiry} onChange={update} />
                  <input name="cvc" aria-label="CVC" placeholder="CVC" inputMode="numeric" autoComplete="cc-csc" required value={form.cvc} onChange={update} />
                </div>
              </fieldset>

              <div className="checkout-summary">
                <div><span>{count} item(s)</span><strong>{formatPrice(subtotal)}</strong></div>
                <div><span>Shipping</span><strong>{shipping === 0 ? 'Free' : formatPrice(shipping)}</strong></div>
                <div className="summary-row total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
              </div>

              {error && <p className="form-error">{error}</p>}
              <button type="submit" className="btn btn-primary place-order" disabled={isEmpty || submitting}>
                {submitting ? 'Placing order…' : `Place order · ${formatPrice(total)}`}
              </button>
              {isEmpty && <p className="form-error">Your cart is empty. Add items before checking out.</p>}
            </form>
          </>
        )}
      </div>
    </div>
  );
}
