'use client';

import { useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { ArrowRightIcon, CloseIcon, MinusIcon, PlusIcon, TrashIcon } from './Icons';
import { formatPrice, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../utils/formatPrice';
import { bogoFreeUnits } from '../utils/pricing';

export default function CartDrawer({ open, onClose, onCheckout }) {
  const { items, count, subtotal, updateQty, removeItem } = useCart();

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div className={`drawer-overlay ${open ? 'visible' : ''}`} onClick={onClose} />
      <aside className={`cart-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <div className="drawer-header">
          <div>
            <h2>Your cart</h2>
            <span>{count} {count === 1 ? 'item' : 'items'}</span>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close cart"><CloseIcon /></button>
        </div>

        {items.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛍️</div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added any gear yet.</p>
            <button className="btn btn-primary" onClick={onClose}>Continue shopping</button>
          </div>
        ) : (
          <>
            <div className="drawer-items">
              {items.map((item) => (
                <div className="cart-item" key={item.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.name} />
                  <div className="cart-item-details">
                    <h4>{item.name}</h4>
                    {item.size && <span className="cart-item-size">Size: {item.size}</span>}
                    {Array.isArray(item.comboItems) && item.comboItems.length > 0 && (
                      <span className="cart-item-size">Combo: {item.comboItems.map((c) => `${c.name} × ${c.qty}`).join(' + ')}</span>
                    )}
                    {(Number(item.bogoBuyQty) || 0) > 0 && (Number(item.bogoGetQty) || 0) > 0 && (
                      <span className="cart-item-size bogo-note">
                        +{bogoFreeUnits(item, item.qty)} FREE (Buy {item.bogoBuyQty} Get {item.bogoGetQty})
                      </span>
                    )}
                    <span className="cart-item-price">{formatPrice(item.price)}</span>
                    <div className="qty-controls">
                      <button onClick={() => updateQty(item.key, item.qty - 1)} aria-label="Decrease quantity"><MinusIcon width={14} height={14} /></button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateQty(item.key, item.qty + 1)} aria-label="Increase quantity"><PlusIcon width={14} height={14} /></button>
                    </div>
                  </div>
                  <button className="remove-item" onClick={() => removeItem(item.key)} aria-label="Remove item"><TrashIcon width={16} height={16} /></button>
                </div>
              ))}
            </div>

            <div className="drawer-footer">
              {subtotal < FREE_SHIPPING_THRESHOLD && (
                <p className="shipping-hint">Add <strong>{formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)}</strong> for free shipping</p>
              )}
              <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
              <div className="summary-row"><span>Shipping</span><strong>{shipping === 0 ? 'Free' : formatPrice(shipping)}</strong></div>
              <div className="summary-row total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
              <button className="btn btn-primary checkout-button" onClick={onCheckout}>
                Checkout <ArrowRightIcon width={18} height={18} />
              </button>
              <button className="continue-link" onClick={onClose}>Continue shopping</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
