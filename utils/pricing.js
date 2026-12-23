// Pricing helpers shared by product cards, cart, checkout and analytics.
//
// Offer precedence (highest first):
//   1. offerPrice — explicit special price, active inside offerStart..offerEnd (if set)
//   2. discountPercent — percentage off the base selling price
//   3. base price
// `oldPrice` (strikethrough MRP) is display-only and never charged.

function todayKeyLocal() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function getOfferState(product) {
  const base = Number(product?.price) || 0;
  const today = todayKeyLocal();

  const inWindow =
    (!product?.offerStart || today >= product.offerStart) &&
    (!product?.offerEnd || today <= product.offerEnd);

  let effective = base;
  let active = false;
  let label = '';

  if (product?.offerPrice > 0 && inWindow) {
    effective = Number(product.offerPrice);
    active = true;
    label = product.offerLabel || 'Special offer';
  } else if (product?.discountPercent > 0 && product.discountPercent < 100) {
    effective = Math.round(base * (1 - product.discountPercent / 100));
    active = true;
    label = `${product.discountPercent}% off`;
  }

  const strikeCandidate = Math.max(base, Number(product?.oldPrice) || 0);
  const strike = active && strikeCandidate > effective ? strikeCandidate : (product?.oldPrice > effective ? Number(product.oldPrice) : 0);
  const percentOff = strike > effective && strike > 0 ? Math.round((1 - effective / strike) * 100) : 0;

  return { effective, strike, percentOff, active, label, base };
}

export function effectivePrice(product) {
  return getOfferState(product).effective;
}

/** Free units earned for a paid quantity under Buy-X-Get-Y on the same product. */
export function bogoFreeUnits(product, qty) {
  const buy = Number(product?.bogoBuyQty) || 0;
  const get = Number(product?.bogoGetQty) || 0;
  if (buy <= 0 || get <= 0 || !(qty > 0)) return 0;
  return Math.floor(qty / buy) * get;
}

/**
 * Stock is "tracked" once a buy has been recorded (stock > 0 or a cost price exists).
 * Untracked products (local catalog, freshly seeded stock:0/costPrice:0) have no
 * stock limit. Use this everywhere instead of ad-hoc stock checks.
 */
export function isStockTracked(product) {
  return (
    typeof product?.stock === 'number' &&
    (product.stock > 0 || product.stockTracked === true || (Number(product.costPrice) || 0) > 0)
  );
}

export function productImages(product) {
  if (Array.isArray(product?.images) && product.images.length > 0) return product.images;
  return product?.image ? [product.image] : [];
}
