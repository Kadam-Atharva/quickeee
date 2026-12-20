"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { FlowProgress } from "@/components/FlowProgress";
import { CouponCard } from "@/components/CouponCard";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BagIcon,
  CheckIcon,
  TagIcon,
} from "@/components/Icons";
import { useStore } from "@/context/StoreContext";
import { COUPONS } from "@/data/coupons";
import { formatINR } from "@/lib/format";
import { calculateCouponDiscount } from "@/lib/pricing";
import type { Coupon } from "@/types/store";

export function CouponsClient() {
  const router = useRouter();
  const {
    cartItems,
    pricing,
    appliedCoupon,
    isHydrated,
    applyCouponCode,
    removeCoupon,
    pushToast,
  } = useStore();

  const [manualCode, setManualCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { available, unavailable, bestOfferCode } = useMemo(() => {
    const avail: Array<{ coupon: Coupon; savings: number }> = [];
    const unavail: Array<{ coupon: Coupon; savings: number }> = [];

    for (const coupon of COUPONS) {
      if (pricing.subtotal >= coupon.minOrder && pricing.subtotal > 0) {
        avail.push({
          coupon,
          savings: calculateCouponDiscount(pricing.subtotal, coupon),
        });
      } else {
        unavail.push({
          coupon,
          savings: 0,
        });
      }
    }

    // Sort available by highest rupee savings first
    avail.sort((a, b) => b.savings - a.savings || a.coupon.minOrder - b.coupon.minOrder);
    // Sort unavailable by closest to unlocking first
    unavail.sort((a, b) => a.coupon.minOrder - b.coupon.minOrder);

    const best = avail.length > 0 && avail[0].savings > 0 ? avail[0].coupon.code : null;

    return { available: avail, unavailable: unavail, bestOfferCode: best };
  }, [pricing.subtotal]);

  const applyAndReturn = (coupon: Coupon) => {
    const result = applyCouponCode(coupon.code);
    if (!result.ok) {
      setErrorMessage(result.error ?? "Unable to apply coupon.");
      setSuccessMessage(null);
      return;
    }

    const savings = calculateCouponDiscount(pricing.subtotal, coupon);
    setErrorMessage(null);
    setSuccessMessage(`${coupon.code} applied! Saving ${formatINR(savings)}.`);
    pushToast({
      message: `${coupon.code} applied`,
      description: `You saved ${formatINR(savings)} on your bag`,
      tone: "success",
    });
    router.push("/bag");
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualCode.trim().toUpperCase();

    if (!trimmed) {
      setErrorMessage("Enter a coupon code to apply.");
      setSuccessMessage(null);
      return;
    }

    if (appliedCoupon && appliedCoupon.code === trimmed) {
      setErrorMessage(`${trimmed} is already applied to your bag.`);
      setSuccessMessage(null);
      return;
    }

    const result = applyCouponCode(trimmed);
    if (!result.ok) {
      setErrorMessage(result.error ?? "Invalid coupon code.");
      setSuccessMessage(null);
      return;
    }

    const matched = COUPONS.find((c) => c.code === trimmed);
    const savings = matched ? calculateCouponDiscount(pricing.subtotal, matched) : 0;
    setErrorMessage(null);
    setSuccessMessage(`${trimmed} applied! Redirecting to your bag...`);
    pushToast({
      message: `${trimmed} applied`,
      description:
        savings > 0
          ? `You saved ${formatINR(savings)} on your bag`
          : "Coupon added to your bag",
      tone: "success",
    });
    router.push("/bag");
  };

  const handleRemove = () => {
    if (!appliedCoupon) return;
    const removedCode = appliedCoupon.code;
    removeCoupon();
    pushToast({
      message: `${removedCode} removed`,
      description: "Totals updated in your bag",
      tone: "default",
    });
  };

  const handleCopied = (code: string) => {
    pushToast({
      message: `Copied ${code}`,
      description: "Paste it above or tap Apply directly",
      tone: "default",
    });
  };

  return (
    <>
      <Header />

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-4xl flex-1 px-4 pt-5 pb-16 focus:outline-none sm:px-6 sm:pt-7">
        {/* Flow Progress */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <FlowProgress activeStep={3} />
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Screen 03 / 05 · Coupons
          </span>
        </div>

        {/* Back Link + Page Title */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link
              href="/bag"
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-ink"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              <span>Back to bag</span>
            </Link>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Apply a coupon
            </h1>
            <p className="mt-1 text-xs text-ink-muted sm:text-sm">
              One coupon per order. Pick the best offer and we&apos;ll update your bag right away.
            </p>
          </div>

          {isHydrated && pricing.itemCount > 0 && (
            <div className="rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-right">
              <p className="text-[11px] font-medium text-ink-muted">Bag subtotal</p>
              <p className="font-mono text-lg font-bold tabular-nums text-ink">
                {formatINR(pricing.subtotal)}
              </p>
            </div>
          )}
        </div>

        {/* Manual Coupon Entry Box */}
        <section
          aria-label="Enter coupon code manually"
          className="mb-6 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5"
        >
          <form onSubmit={handleManualSubmit} noValidate>
            <label
              htmlFor="coupon-code-input"
              className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-secondary"
            >
              <TagIcon className="h-3.5 w-3.5 text-accent" />
              <span>Have a promo code?</span>
            </label>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="coupon-code-input"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={manualCode}
                onChange={(e) => {
                  setManualCode(e.target.value.toUpperCase());
                  if (errorMessage) setErrorMessage(null);
                  if (successMessage) setSuccessMessage(null);
                }}
                placeholder="e.g. FIRST200 or STRIDE15"
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={errorMessage ? "coupon-error-msg" : undefined}
                className={`h-12 w-full rounded-xl border bg-canvas px-4 font-mono text-sm font-semibold tracking-wider uppercase text-ink placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-muted transition-colors focus:outline-none sm:flex-1 ${
                  errorMessage
                    ? "border-accent focus:border-accent"
                    : "border-border-subtle focus:border-ink"
                }`}
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-ink px-6 text-sm font-semibold text-canvas transition-colors hover:bg-accent"
              >
                Apply code
              </button>
            </div>

            {errorMessage && (
              <p
                id="coupon-error-msg"
                role="alert"
                className="mt-2.5 text-xs font-semibold text-accent"
              >
                {errorMessage}
              </p>
            )}

            {successMessage && (
              <p
                role="status"
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-savings"
              >
                <CheckIcon className="h-3.5 w-3.5" />
                <span>{successMessage}</span>
              </p>
            )}
          </form>
        </section>

        {/* Empty Bag Banner */}
        {isHydrated && cartItems.length === 0 && (
          <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-border-strong bg-surface p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stage text-accent">
                <BagIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  Your bag is currently empty
                </p>
                <p className="text-xs text-ink-secondary">
                  Browse all {COUPONS.length} codes below, then add a pair to unlock and apply them.
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-canvas transition-colors hover:bg-accent"
            >
              <span>Shop drops</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Loading Shimmer */}
        {!isHydrated ? (
          <div className="space-y-4">
            <div className="skeleton-shimmer h-36 rounded-2xl" />
            <div className="skeleton-shimmer h-36 rounded-2xl" />
            <div className="skeleton-shimmer h-36 rounded-2xl" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Available Coupons Section */}
            <section aria-labelledby="available-coupons-heading">
              <div className="mb-3 flex items-center justify-between">
                <h2
                  id="available-coupons-heading"
                  className="font-display text-xl font-bold tracking-tight text-ink"
                >
                  Available for your bag
                  <span className="ml-2 rounded-full bg-savings-soft px-2 py-0.5 font-mono text-xs font-semibold text-savings">
                    {available.length}
                  </span>
                </h2>
                {available.length > 0 && bestOfferCode && (
                  <span className="hidden text-xs font-medium text-ink-muted sm:inline">
                    Sorted by biggest savings
                  </span>
                )}
              </div>

              {available.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-6 text-center">
                  <p className="text-sm font-semibold text-ink">
                    No coupons unlocked yet
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {pricing.itemCount === 0
                      ? "Add items worth ₹999 or more to unlock your first ₹200 off."
                      : `Add ${formatINR(Math.max(0, 999 - pricing.subtotal))} more to unlock FIRST200 (flat ₹200 off).`}
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {available.map(({ coupon, savings }) => (
                    <CouponCard
                      key={coupon.code}
                      coupon={coupon}
                      subtotal={pricing.subtotal}
                      savingsAmount={savings}
                      isAvailable
                      isBestOffer={coupon.code === bestOfferCode}
                      isApplied={appliedCoupon?.code === coupon.code}
                      hasAnotherApplied={Boolean(
                        appliedCoupon && appliedCoupon.code !== coupon.code
                      )}
                      onApply={applyAndReturn}
                      onRemove={handleRemove}
                      onCopied={handleCopied}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Unavailable Coupons Section */}
            {unavailable.length > 0 && (
              <section aria-labelledby="unavailable-coupons-heading">
                <div className="mb-3 flex items-center justify-between">
                  <h2
                    id="unavailable-coupons-heading"
                    className="font-display text-xl font-bold tracking-tight text-ink-secondary"
                  >
                    Unavailable right now
                    <span className="ml-2 rounded-full bg-stage px-2 py-0.5 font-mono text-xs font-semibold text-ink-muted">
                      {unavailable.length}
                    </span>
                  </h2>
                  <span className="hidden text-xs text-ink-muted sm:inline">
                    Add more to unlock
                  </span>
                </div>

                <div className="space-y-3.5">
                  {unavailable.map(({ coupon }) => (
                    <CouponCard
                      key={coupon.code}
                      coupon={coupon}
                      subtotal={pricing.subtotal}
                      savingsAmount={0}
                      isAvailable={false}
                      isBestOffer={false}
                      isApplied={false}
                      hasAnotherApplied={false}
                      onApply={applyAndReturn}
                      onRemove={handleRemove}
                      onCopied={handleCopied}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </>
  );
}
