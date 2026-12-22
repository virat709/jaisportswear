const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const formatPrice = (amount) => rupeeFormatter.format(amount);

export const FREE_SHIPPING_THRESHOLD = 1000;
export const SHIPPING_FEE = 99;
