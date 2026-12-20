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
