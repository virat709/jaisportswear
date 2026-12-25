'use client';

import { useState } from 'react';
import { StarIcon } from './Icons';
import { formatPrice } from '../utils/formatPrice';
import { getOfferState, isStockTracked, productImages } from '../utils/pricing';

const CLOTHING_SIZES = ['S', 'M', 'L', 'XL'];
const SHOE_SIZES = ['7', '8', '9', '10', '11'];

export default function ProductCard({ product, onAdd }) {
  const [showSizes, setShowSizes] = useState(false);
  const [comboMode, setComboMode] = useState(false);
  const [comboStep, setComboStep] = useState(null); // null | 'main' | 'partner'
  const [mainSize, setMainSize] = useState('');
  const [imgIndex, setImgIndex] = useState(0);
  const sizes = product.category === 'Footwear' ? SHOE_SIZES : CLOTHING_SIZES;
  const partnerSizes =
    (product.comboWithCategory || product.category) === 'Footwear' ? SHOE_SIZES : CLOTHING_SIZES;
  const images = productImages(product);
  const offer = getOfferState(product);
  const isCombo = Array.isArray(product.comboItems) && product.comboItems.length > 0;
  const hasBogo = (Number(product.bogoBuyQty) || 0) > 0 && (Number(product.bogoGetQty) || 0) > 0;
  const hasComboOffer = Boolean(product.comboWithId && product.comboPrice > 0);

  // Stock is "tracked" once a buy has been recorded (stock > 0 or a cost price exists);
  // untracked products (local catalog / not yet bought) stay purchasable as before.
  const stockTracked = isStockTracked(product);
  const outOfStock = stockTracked && product.stock <= 0;

  const handleAdd = (size = '') => {
    if (comboMode && hasComboOffer) {
      if (comboStep === 'main') {
        setMainSize(size);
        setComboStep('partner');
        return;
      }
      if (comboStep === 'partner') {
        onAdd({ ...product, price: offer.effective }, mainSize);
        const partnerPrice = Math.max(0, (Number(product.comboPrice) || 0) - offer.effective);
        onAdd(
          {
            // Full partner snapshot (stock/BOGO fields included) so cart caps
            // and checkout deductions treat the partner like a normal product.
            ...(product.comboPartner || {}),
            id: product.comboWithId,
            name: product.comboWithName || 'Combo item',
            image: product.comboWithImage || product.image,
            price: partnerPrice,
            category: product.comboWithCategory || product.category,
          },
          size
        );
        setComboMode(false);
        setComboStep(null);
        setMainSize('');
        setShowSizes(false);
        return;
      }
    }
    onAdd({ ...product, price: offer.effective }, size);
    setComboMode(false);
    setComboStep(null);
    setMainSize('');
    setShowSizes(false);
  };

  const toggleSizes = (withCombo) => {
    setComboMode(Boolean(withCombo));
    setComboStep(withCombo ? 'main' : null);
    setMainSize('');
    setShowSizes((v) => !v);
  };

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[imgIndex] || product.image}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        {product.badge && <span className={`badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>}
        {offer.percentOff > 0 && (
          <span className="discount-badge">−{offer.percentOff}%</span>
        )}
        {images.length > 1 && (
          <div className="product-thumbs" aria-label={`Photos of ${product.name}`}>
            {images.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                className={i === imgIndex ? 'active' : ''}
                aria-label={`View photo ${i + 1}`}
                aria-pressed={i === imgIndex}
                onClick={() => setImgIndex(i)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
        {!outOfStock && (
          <button
            className="quick-add"
            aria-expanded={showSizes}
            aria-label={`Quick add ${product.name}, choose a size`}
            onClick={() => toggleSizes(false)}
          >
            + Quick add
          </button>
        )}
      </div>

      {showSizes && (
        <div className="size-picker">
          <span>
            {comboMode && comboStep === 'partner'
              ? `${product.comboWithName || 'Partner'} size:`
              : comboMode
                ? 'Your size:'
                : 'Select size:'}
          </span>
          {(comboMode && comboStep === 'partner' ? partnerSizes : sizes).map((size) => (
            <button key={size} aria-label={`Add size ${size} to cart`} onClick={() => handleAdd(size)}>{size}</button>
          ))}
        </div>
      )}

      <div className="product-info">
        <span className="product-category">{product.category} · {product.sport}</span>
        <h3 className="product-name">{product.name}</h3>
        <div className="rating">
          <StarIcon width={14} height={14} />
          <strong>{Number(product.rating || 0).toFixed(1)}</strong>
          <span>({product.reviews || 0})</span>
        </div>
        {product.description && <p className="product-desc">{product.description}</p>}

        {isCombo && (
          <p className="combo-note">
            Combo: {product.comboItems.map((c) => `${c.name} × ${c.qty}`).join(' + ')}
          </p>
        )}
        {hasComboOffer && (
          <p className="combo-note">
            Combo with {product.comboWithName} @ {formatPrice(product.comboPrice)}
            {comboMode ? ' — pick both sizes to add the combo' : ''}
          </p>
        )}
        {offer.active && <p className="offer-note">{offer.label}</p>}
        {hasBogo && (
          <p className="bogo-note">
            Buy {product.bogoBuyQty} get {product.bogoGetQty} FREE
          </p>
        )}

        <div className="price-row">
          <span className="price">{formatPrice(offer.effective)}</span>
          {offer.strike > 0 && <span className="old-price">{formatPrice(offer.strike)}</span>}
        </div>

        {stockTracked && (
          <p className={`stock-note ${outOfStock ? 'stock-out' : product.stock <= 5 ? 'stock-low' : ''}`}>
            {outOfStock ? 'Out of stock' : product.stock <= 5 ? `Only ${product.stock} left` : `${product.stock} in stock`}
          </p>
        )}
        <button
          className="add-to-cart"
          aria-expanded={showSizes}
          disabled={outOfStock}
          onClick={() => toggleSizes(false)}
        >
          {outOfStock ? 'Out of stock' : 'Add to cart'}
        </button>
        {hasComboOffer && !outOfStock && (
          <button
            className="combo-add-btn"
            aria-expanded={showSizes && comboMode}
            onClick={() => toggleSizes(true)}
          >
            Add combo with {product.comboWithName} · {formatPrice(product.comboPrice)}
          </button>
        )}
      </div>
    </article>
  );
}
