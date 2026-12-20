import type { Coupon } from "@/types/store";

export const COUPONS: Coupon[] = [
  {
    code: "FIRST200",
    title: "₹200 off your first drop",
    description: "Flat ₹200 instant savings on any order above ₹999.",
    type: "flat",
    value: 200,
    minOrder: 999,
    expiry: "31 Dec 2026",
    tag: "Popular",
    terms: [
      "Valid on orders with bag subtotal of ₹999 or more.",
      "Applicable once per checkout session.",
      "Cannot be combined with other coupon codes.",
    ],
  },
  {
    code: "STRIDE15",
    title: "15% off up to ₹300",
    description: "Save 15% on mid-week rotation picks above ₹1,999.",
    type: "percentage",
    value: 15,
    maxDiscount: 300,
    minOrder: 1999,
    expiry: "15 Jan 2027",
    terms: [
      "Maximum discount capped at ₹300.",
      "Valid across all categories including Runners and Slides.",
      "Discount applies on selling price before delivery fee.",
    ],
  },
  {
    code: "DROP500",
    title: "Flat ₹500 off",
    description: "Instant ₹500 off on orders worth ₹3,999 and above.",
    type: "flat",
    value: 500,
    minOrder: 3999,
    expiry: "31 Jan 2027",
    tag: "Value Pick",
    terms: [
      "Minimum bag subtotal of ₹3,999 required.",
      "Valid on all sneakers, trail shoes, and high-tops.",
      "Automatically recalculates if bag items change.",
    ],
  },
  {
    code: "WEEKEND20",
    title: "20% off up to ₹800",
    description: "Big weekend drop deal on orders of ₹4,499 or more.",
    type: "percentage",
    value: 20,
    maxDiscount: 800,
    minOrder: 4499,
    expiry: "20 Jan 2027",
    terms: [
      "Discount capped at ₹800 per order.",
      "Applies to all full-price and discounted styles.",
      "Valid on UPI, Card, Net Banking, and COD.",
    ],
  },
  {
    code: "GRAIL1000",
    title: "Flat ₹1,000 off",
    description: "Collector reward on carts above ₹7,999.",
    type: "flat",
    value: 1000,
    minOrder: 7999,
    expiry: "28 Feb 2027",
    terms: [
      "Valid on orders with bag subtotal of ₹7,999 or more.",
      "Cannot be redeemed for cash.",
      "One coupon allowed per order.",
    ],
  },
  {
    code: "QUICKEEE10",
    title: "10% off up to ₹500",
    description: "Quick instant 10% off on orders above ₹1,499.",
    type: "percentage",
    value: 10,
    maxDiscount: 500,
    minOrder: 1499,
    expiry: "31 Mar 2027",
    terms: [
      "Maximum discount capped at ₹500.",
      "Applicable on all footwear drops.",
      "Eligible on minimum bag value of ₹1,499.",
    ],
  },
];

export const COUPONS_BY_CODE = new Map<string, Coupon>(
  COUPONS.map((coupon) => [coupon.code.toUpperCase(), coupon])
);
