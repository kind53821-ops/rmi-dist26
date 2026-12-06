export function getPromotionPricing(product) {
  const original = Number(product?.compare_at_price ?? product?.price);
  if (!Number.isFinite(original) || original < 0) return { original: null, final: null, discount: null };
  const percent = Number(product?.discount_percent ?? 38);
  const afterFirst = original * (1 - percent / 100);
  const final = Math.round((afterFirst * 0.95 + Number.EPSILON) * 100) / 100;
  return {
    original: Math.round((original + Number.EPSILON) * 100) / 100,
    final,
    discount: Math.round((1 - final / original) * 1000) / 10,
  };
}

export function formatMAD(value) {
  return new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 }).format(value) + " DH";
}