export type ProductCategory =
  | "All"
  | "Runners"
  | "High-Tops"
  | "Retro Court"
  | "Trail"
  | "Slides";

export type ShoeSize = "UK 6" | "UK 7" | "UK 8" | "UK 9" | "UK 10" | "UK 11";

export interface ProductColorway {
  id: string;
  name: string;
  hex: string;
  accentHex: string;
  /** CSS filter subtle hue/tone adjustment for secondary angle/variant previews */
  filterStyle?: string;
}

export interface Product {
  id: string;
  slug: string;
  brand: string;
  name: string;
  category: Exclude<ProductCategory, "All">;
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  image: string;
  alt: string;
  description: string;
  material: string;
  weightGrams: number;
  colorways: ProductColorway[];
  sizes: ShoeSize[];
  /** Sizes currently low in stock (used for tactile stock nudges) */
  lowStockSizes: ShoeSize[];
  /** Optional quick-swipe studio angles (crops/framing driven by product view presets) */
  angles: Array<{
    label: string;
    objectPosition: string;
    scale: number;
  }>;
}

export interface CartItem {
  /** Composite key: `${productId}__${colorwayId}__${size}` */
  key: string;
  productId: string;
  colorwayId: string;
  size: ShoeSize;
  quantity: number;
  addedAt: number;
}

export type CouponType = "flat" | "percentage";

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: CouponType;
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiry: string;
  terms: string[];
  tag?: string;
}

export interface PriceBreakdown {
  itemCount: number;
  totalMrp: number;
  productDiscount: number;
  subtotal: number;
  couponDiscount: number;
  deliveryFee: number;
  amountPayable: number;
  totalSavings: number;
  amountForFreeDelivery: number;
  qualifiesForFreeDelivery: boolean;
}

export type SortOption = "featured" | "price-asc" | "price-desc" | "discount-desc";

export type PriceRangeFilter = "all" | "under-3000" | "3000-6000" | "above-6000";

export interface ToastMessage {
  id: string;
  message: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  tone?: "default" | "success" | "error";
  onAction?: () => void;
}

export interface DeliveryAddress {
  id: string;
  label: "Home" | "Work" | "Other";
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface DeliverySlot {
  id: string;
  title: string;
  window: string;
  etaText: string;
  badge?: string;
}

export type PaymentMethodType = "upi" | "card" | "netbanking" | "cod";

export type CardBrand = "visa" | "mastercard" | "rupay" | "unknown";

export interface SavedCardMock {
  id: string;
  bankName: string;
  brand: Exclude<CardBrand, "unknown">;
  last4: string;
  expiry: string;
  holderName: string;
}

export interface OrderItemSnapshot {
  key: string;
  productId: string;
  name: string;
  brand: string;
  image: string;
  colorwayName: string;
  size: ShoeSize;
  quantity: number;
  unitPrice: number;
  unitMrp: number;
}

export interface OrderRecord {
  orderId: string;
  placedAtIso: string;
  paymentMethodType: PaymentMethodType;
  paymentMethodLabel: string;
  address: DeliveryAddress;
  deliverySlot: DeliverySlot;
  items: OrderItemSnapshot[];
  breakdown: PriceBreakdown;
  appliedCouponCode: string | null;
}
