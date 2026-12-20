import type { CartItem, Coupon, PriceBreakdown, Product } from "@/types/store";

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;

/**
 * Evaluates how much discount a coupon grants on a given subtotal.
 * Returns 0 when the subtotal doesn't meet the coupon's minimum order.
 */
export function calculateCouponDiscount(subtotal: number, coupon: Coupon | null): number {
  if (!coupon || subtotal <= 0 || subtotal < coupon.minOrder) {
    return 0;
  }

  if (coupon.type === "flat") {
    return Math.min(coupon.value, subtotal);
  }

  const rawPercent = Math.round((subtotal * coupon.value) / 100);
  const capped = coupon.maxDiscount ? Math.min(rawPercent, coupon.maxDiscount) : rawPercent;
  return Math.min(capped, subtotal);
}

/**
 * Single source of truth for bag, coupon, delivery, and payable totals across all 5 screens.
 */
export function calculatePriceBreakdown(
  cartItems: CartItem[],
  productsById: Map<string, Product>,
  appliedCoupon: Coupon | null
): PriceBreakdown {
  let itemCount = 0;
  let totalMrp = 0;
  let subtotal = 0;

  for (const item of cartItems) {
    const product = productsById.get(item.productId);
    if (!product || item.quantity <= 0) continue;

    itemCount += item.quantity;
    totalMrp += product.mrp * item.quantity;
    subtotal += product.price * item.quantity;
  }

  const productDiscount = Math.max(0, totalMrp - subtotal);
  const couponDiscount = calculateCouponDiscount(subtotal, appliedCoupon);
  const subtotalAfterCoupon = Math.max(0, subtotal - couponDiscount);

  const qualifiesForFreeDelivery = itemCount === 0 || subtotal > FREE_DELIVERY_THRESHOLD;
  const deliveryFee = itemCount === 0 ? 0 : qualifiesForFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const amountForFreeDelivery =
    itemCount === 0 || subtotal > FREE_DELIVERY_THRESHOLD
      ? 0
      : FREE_DELIVERY_THRESHOLD + 1 - subtotal;

  const amountPayable = subtotalAfterCoupon + deliveryFee;
  const totalSavings = productDiscount + couponDiscount + (itemCount > 0 && deliveryFee === 0 ? STANDARD_DELIVERY_FEE : 0);

  return {
    itemCount,
    totalMrp,
    productDiscount,
    subtotal,
    couponDiscount,
    deliveryFee,
    amountPayable,
    totalSavings,
    amountForFreeDelivery,
    qualifiesForFreeDelivery,
  };
}
