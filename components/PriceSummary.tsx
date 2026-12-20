"use client";

import React from "react";
import Link from "next/link";
import { formatINR } from "@/lib/format";
import { FREE_DELIVERY_THRESHOLD, STANDARD_DELIVERY_FEE } from "@/lib/pricing";
import {
  ArrowRightIcon,
  ShieldCheckIcon,
  SparkleIcon,
  TagIcon,
} from "@/components/Icons";
import type { Coupon, PriceBreakdown } from "@/types/store";

interface PriceSummaryProps {
  pricing: PriceBreakdown;
  appliedCoupon: Coupon | null;
  onRemoveCoupon: () => void;
  availableCouponsCount: number;
}

export function PriceSummary({
  pricing,
  appliedCoupon,
  onRemoveCoupon,
  availableCouponsCount,
}: PriceSummaryProps) {
  const couponMinUnmet =
    appliedCoupon !== null && pricing.subtotal < appliedCoupon.minOrder;
  const shortfallForCoupon = couponMinUnmet
    ? appliedCoupon.minOrder - pricing.subtotal
    : 0;

  return (
    <div className="space-y-4">
      {/* Savings Celebration Banner */}
      {pricing.totalSavings > 0 && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-savings/25 bg-savings-soft px-4 py-3 text-savings">
          <SparkleIcon className="h-4 w-4 shrink-0" />
          <p className="text-xs font-semibold sm:text-[13px]">
            You&apos;re saving{" "}
            <span className="font-mono font-bold">
              {formatINR(pricing.totalSavings)}
            </span>{" "}
            on this order!
          </p>
        </div>
      )}

      {/* Coupons Card */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-stage text-accent">
              <TagIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">Coupons & offers</h2>
              {!appliedCoupon && (
                <p className="text-[11px] text-ink-muted">
                  {availableCouponsCount > 0
                    ? `${availableCouponsCount} ${
                        availableCouponsCount === 1 ? "coupon" : "coupons"
                      } ready to apply`
                    : "Explore deals to unlock discounts"}
                </p>
              )}
            </div>
          </div>

          <Link
            href="/coupons"
            className="inline-flex h-9 items-center gap-1 rounded-full border border-border-subtle bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:border-ink"
          >
            <span>{appliedCoupon ? "Change" : "Apply"}</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Applied Coupon State */}
        {appliedCoupon && (
          <div
            className={`mt-3 flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5 ${
              couponMinUnmet
                ? "border-accent/40 bg-accent/5"
                : "border-savings/30 bg-savings-soft/60"
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded border border-dashed border-ink/30 bg-white px-2 py-0.5 font-mono text-[11px] font-bold tracking-wide text-ink">
                  {appliedCoupon.code}
                </span>
                {!couponMinUnmet && pricing.couponDiscount > 0 && (
                  <span className="font-mono text-xs font-semibold text-savings">
                    -{formatINR(pricing.couponDiscount)} saved
                  </span>
                )}
              </div>
              {couponMinUnmet ? (
                <p className="mt-1.5 text-[11px] font-medium text-accent">
                  Add {formatINR(shortfallForCoupon)} more to keep {appliedCoupon.code}{" "}
                  active (min order {formatINR(appliedCoupon.minOrder)}).
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-ink-secondary">
                  {appliedCoupon.title}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onRemoveCoupon}
              className="shrink-0 text-xs font-semibold text-accent underline underline-offset-4 hover:text-accent-dark"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      {/* Price Breakdown Card */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-ink">
            Price breakdown
          </h2>
          <span className="font-mono text-[11px] text-ink-muted">
            {pricing.itemCount} {pricing.itemCount === 1 ? "item" : "items"}
          </span>
        </div>

        <dl className="mt-4 space-y-3 border-b border-border-subtle pb-4 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-ink-secondary">Total MRP</dt>
            <dd className="font-mono font-medium tabular-nums text-ink">
              {formatINR(pricing.totalMrp)}
            </dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="text-ink-secondary">Discount on MRP</dt>
            <dd className="font-mono font-semibold tabular-nums text-savings">
              -{formatINR(pricing.productDiscount)}
            </dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="text-ink-secondary">Coupon discount</dt>
            <dd
              className={`font-mono font-semibold tabular-nums ${
                pricing.couponDiscount > 0 ? "text-savings" : "text-ink-muted"
              }`}
            >
              {pricing.couponDiscount > 0
                ? `-${formatINR(pricing.couponDiscount)}`
                : appliedCoupon && couponMinUnmet
                  ? "₹0 (min unmet)"
                  : "₹0"}
            </dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="text-ink-secondary">
              Delivery fee
              {!pricing.qualifiesForFreeDelivery && (
                <span className="ml-1.5 text-[11px] text-ink-muted">
                  (free above {formatINR(FREE_DELIVERY_THRESHOLD)})
                </span>
              )}
            </dt>
            <dd className="flex items-center gap-1.5 font-mono tabular-nums">
              {pricing.qualifiesForFreeDelivery ? (
                <>
                  <span className="text-xs text-ink-muted line-through">
                    {formatINR(STANDARD_DELIVERY_FEE)}
                  </span>
                  <span className="font-semibold text-savings">FREE</span>
                </>
              ) : (
                <span className="font-medium text-ink">
                  {formatINR(pricing.deliveryFee)}
                </span>
              )}
            </dd>
          </div>
        </dl>

        <div className="flex items-baseline justify-between pt-4">
          <span className="font-display text-base font-bold text-ink">
            Amount payable
          </span>
          <span className="font-mono text-2xl font-bold tabular-nums text-ink">
            {formatINR(pricing.amountPayable)}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-ink-muted">
          Inclusive of all taxes · Free 7-day size exchange
        </p>

        {/* Desktop Primary CTA */}
        <Link
          href="/checkout"
          className="mt-5 hidden h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-canvas transition-colors hover:bg-accent lg:inline-flex"
        >
          <span>Proceed to Checkout</span>
          <span className="font-mono opacity-85">
            · {formatINR(pricing.amountPayable)}
          </span>
          <ArrowRightIcon className="h-4 w-4" />
        </Link>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
          <ShieldCheckIcon className="h-3.5 w-3.5 text-savings" />
          <span>Secure mocked checkout · Zero real payment</span>
        </div>
      </div>
    </div>
  );
}
