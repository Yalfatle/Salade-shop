export function formatPrice(cents, currency = "EUR") {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(
    (cents ?? 0) / 100
  );
}

export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// A sale is only real if there's a sale price AND a future end date.
// Expired sales vanish automatically - no zombie discounts.
export function saleActive(product, now = new Date()) {
  return Boolean(
    product?.sale_price_cents != null &&
      product?.sale_ends_at &&
      new Date(product.sale_ends_at) > now
  );
}

export function salePercent(product) {
  if (!product?.price_cents) return 0;
  return Math.round(100 - (product.sale_price_cents / product.price_cents) * 100);
}
