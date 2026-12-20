"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { FlowProgress } from "@/components/FlowProgress";
import {
  ArrowRightIcon,
  BagIcon,
  CalendarIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  MapPinIcon,
  PrinterIcon,
  ShareIcon,
} from "@/components/Icons";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import type { OrderRecord } from "@/types/store";

const CONFETTI_PIECES = [
  { color: "#E8532A", dx: "-58px", dy: "-48px", rot: "120deg", w: "8px", h: "8px", round: true },
  { color: "#147347", dx: "54px", dy: "-52px", rot: "-140deg", w: "9px", h: "5px", round: false },
  { color: "#141413", dx: "-74px", dy: "-12px", rot: "90deg", w: "7px", h: "7px", round: false },
  { color: "#E8532A", dx: "72px", dy: "-10px", rot: "180deg", w: "7px", h: "7px", round: true },
  { color: "#147347", dx: "-34px", dy: "-64px", rot: "60deg", w: "6px", h: "10px", round: false },
  { color: "#EAB308", dx: "36px", dy: "-66px", rot: "-80deg", w: "8px", h: "8px", round: true },
  { color: "#141413", dx: "-44px", dy: "40px", rot: "145deg", w: "7px", h: "5px", round: false },
  { color: "#E8532A", dx: "46px", dy: "38px", rot: "-115deg", w: "8px", h: "5px", round: false },
] as const;

function formatOrderTimestamp(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function getEstimatedDeliveryDate(iso: string, slotId: string): string {
  const date = new Date(iso);
  const daysToAdd = slotId === "slot-standard" ? 2 : 3;
  date.setDate(date.getDate() + daysToAdd);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function buildReceiptText(order: OrderRecord): string {
  const placedAt = formatOrderTimestamp(order.placedAtIso);
  const eta = getEstimatedDeliveryDate(order.placedAtIso, order.deliverySlot.id);
  const itemLines = order.items
    .map(
      (item) =>
        `  - ${item.brand} ${item.name} (${item.colorwayName}, ${item.size}) x${item.quantity} : ${formatINR(
          item.unitPrice * item.quantity
        )}`
    )
    .join("\n");

  return [
    "STRIDE. — ORDER RECEIPT (MOCKED DEMO)",
    "======================================",
    `Order ID      : ${order.orderId}`,
    `Date & Time   : ${placedAt}`,
    `Payment       : ${order.paymentMethodLabel}`,
    `Est. Delivery : ${eta} (${order.deliverySlot.window})`,
    "",
    "DELIVERING TO",
    `  ${order.address.fullName} (${order.address.label})`,
    `  ${order.address.line1}${order.address.line2 ? `, ${order.address.line2}` : ""}`,
    `  ${order.address.city}, ${order.address.state} - ${order.address.pincode}`,
    `  +91 ${order.address.phone}`,
    "",
    "ITEMS",
    itemLines,
    "",
    "PRICE SUMMARY",
    `  Total MRP        : ${formatINR(order.breakdown.totalMrp)}`,
    `  Product Discount : -${formatINR(order.breakdown.productDiscount)}`,
    order.breakdown.couponDiscount > 0 && order.appliedCouponCode
      ? `  Coupon (${order.appliedCouponCode}) : -${formatINR(order.breakdown.couponDiscount)}`
      : null,
    `  Delivery Fee     : ${order.breakdown.deliveryFee === 0 ? "FREE" : formatINR(order.breakdown.deliveryFee)}`,
    `  Amount Paid      : ${formatINR(order.breakdown.amountPayable)}`,
    "",
    "Made with ♥ by Atharva Kadam",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

export function SuccessClient() {
  const router = useRouter();
  const { latestOrder, isHydrated, clearCart, pushToast } = useStore();
  const [copiedId, setCopiedId] = useState(false);

  const formattedDate = useMemo(
    () => (latestOrder ? formatOrderTimestamp(latestOrder.placedAtIso) : ""),
    [latestOrder]
  );

  const estimatedDelivery = useMemo(
    () =>
      latestOrder
        ? getEstimatedDeliveryDate(latestOrder.placedAtIso, latestOrder.deliverySlot.id)
        : "",
    [latestOrder]
  );

  const handleContinueShopping = () => {
    clearCart();
    router.push("/");
  };

  const handleCopyOrderId = async () => {
    if (!latestOrder) return;
    try {
      await navigator.clipboard.writeText(latestOrder.orderId);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
    setCopiedId(true);
    pushToast({
      message: "Order ID copied",
      description: latestOrder.orderId,
      tone: "default",
    });
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleDownloadReceipt = () => {
    if (!latestOrder) return;
    const text = buildReceiptText(latestOrder);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${latestOrder.orderId}-receipt.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    pushToast({
      message: "Receipt downloaded",
      description: `${latestOrder.orderId}-receipt.txt`,
      tone: "success",
    });
  };

  const handleShareReceipt = async () => {
    if (!latestOrder) return;
    const receiptText = buildReceiptText(latestOrder);

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `STRIDE Order ${latestOrder.orderId}`,
          text: receiptText,
        });
        return;
      } catch {
        // User cancelled share sheet or platform refused; fall back cleanly to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(receiptText);
      pushToast({
        message: "Receipt copied to share",
        description: "Paste anywhere to share your order confirmation",
        tone: "success",
      });
    } catch {
      pushToast({
        message: "Unable to share automatically",
        description: "Use Download receipt instead",
        tone: "default",
      });
    }
  };

  return (
    <>
      <Header />

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-4xl flex-1 px-4 pt-5 pb-16 focus:outline-none sm:px-6 sm:pt-7">
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <FlowProgress activeStep={5} />
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Screen 05 / 05 · Confirmation
          </span>
        </div>

        {!isHydrated ? (
          <div className="space-y-4">
            <div className="skeleton-shimmer h-56 rounded-3xl" />
            <div className="skeleton-shimmer h-64 rounded-3xl" />
          </div>
        ) : !latestOrder ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-border-strong bg-surface p-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-stage text-accent">
              <BagIcon className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-ink">
              No recent order found
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              Complete a mocked checkout to see your order confirmation and receipt here.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-canvas hover:bg-accent"
            >
              <span>Browse drops</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Hero Success Card */}
            <section className="overflow-hidden rounded-3xl border border-border-subtle bg-surface px-5 pt-9 pb-7 text-center sm:px-10 sm:pt-11 sm:pb-8">
              {/* Tasteful Animated Checkmark + Confetti Bursts */}
              <div className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center">
                {CONFETTI_PIECES.map((piece, idx) => (
                  <span
                    key={idx}
                    aria-hidden="true"
                    style={
                      {
                        backgroundColor: piece.color,
                        width: piece.w,
                        height: piece.h,
                        borderRadius: piece.round ? "9999px" : "2px",
                        "--dx": piece.dx,
                        "--dy": piece.dy,
                        "--rot": piece.rot,
                      } as React.CSSProperties
                    }
                    className="animate-confetti pointer-events-none absolute top-1/2 left-1/2"
                  />
                ))}

                <div className="animate-check-ring flex h-20 w-20 items-center justify-center rounded-full bg-savings text-white shadow-lg shadow-savings/30 ring-8 ring-savings-soft">
                  <svg
                    viewBox="0 0 36 36"
                    fill="none"
                    className="h-10 w-10"
                    aria-hidden="true"
                  >
                    <path
                      d="M8.5 18.5 15 25l12.5-13.5"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-check-draw"
                    />
                  </svg>
                </div>
              </div>

              <span className="inline-flex items-center rounded-full bg-savings-soft px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-savings">
                {latestOrder.paymentMethodType === "cod"
                  ? "Order confirmed"
                  : "Payment successful"}
              </span>

              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                You&apos;re laced up!
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
                Thanks,{" "}
                <strong className="font-semibold text-ink">
                  {latestOrder.address.fullName}
                </strong>
                . Your mocked order has been confirmed and we&apos;re preparing your drop for dispatch.
              </p>

              {/* Key Order Facts Grid */}
              <div className="mt-7 grid grid-cols-2 gap-3 rounded-2xl border border-border-subtle bg-canvas p-4 text-left sm:grid-cols-4">
                <div>
                  <p className="text-[11px] font-medium text-ink-muted">Order ID</p>
                  <button
                    type="button"
                    onClick={handleCopyOrderId}
                    className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs font-bold text-ink hover:text-accent sm:text-[13px]"
                    aria-label="Copy order ID"
                  >
                    <span>{latestOrder.orderId}</span>
                    {copiedId ? (
                      <CheckIcon className="h-3.5 w-3.5 text-savings" />
                    ) : (
                      <CopyIcon className="h-3.5 w-3.5 text-ink-muted" />
                    )}
                  </button>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-ink-muted">
                    {latestOrder.paymentMethodType === "cod" ? "Amount due" : "Amount paid"}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-ink sm:text-[15px]">
                    {formatINR(latestOrder.breakdown.amountPayable)}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-ink-muted">Payment method</p>
                  <p className="mt-0.5 truncate text-xs font-bold text-ink sm:text-[13px]">
                    {latestOrder.paymentMethodLabel}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-ink-muted">Date &amp; time</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-ink">
                    {formattedDate}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="no-print mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-ink"
                >
                  <DownloadIcon className="h-4 w-4" />
                  <span>Download receipt</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareReceipt}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-ink"
                >
                  <ShareIcon className="h-4 w-4" />
                  <span>Share</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-ink"
                >
                  <PrinterIcon className="h-4 w-4" />
                  <span>Print / PDF</span>
                </button>
              </div>
            </section>

            {/* Delivery Info + Items Summary */}
            <div className="grid gap-5 md:grid-cols-12">
              <div className="space-y-4 md:col-span-7">
                <section className="rounded-2xl border border-border-subtle bg-surface p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-ink">
                      Items summary
                    </h2>
                    <span className="font-mono text-xs text-ink-muted">
                      {latestOrder.breakdown.itemCount}{" "}
                      {latestOrder.breakdown.itemCount === 1 ? "pair" : "pairs"}
                    </span>
                  </div>

                  <ul className="divide-y divide-border-subtle">
                    {latestOrder.items.map((item) => (
                      <li key={item.key} className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0">
                        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-stage">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                            {item.brand}
                          </p>
                          <p className="truncate text-sm font-bold text-ink">
                            {item.name}
                          </p>
                          <p className="text-xs text-ink-secondary">
                            {item.colorwayName} · {item.size} · Qty {item.quantity}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-sm font-semibold tabular-nums text-ink">
                            {formatINR(item.unitPrice * item.quantity)}
                          </p>
                          {item.unitMrp > item.unitPrice && (
                            <p className="font-mono text-[11px] text-ink-muted line-through">
                              {formatINR(item.unitMrp * item.quantity)}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <div className="space-y-4 md:col-span-5">
                {/* Estimated Delivery */}
                <section className="rounded-2xl border border-border-subtle bg-surface p-5">
                  <div className="flex items-center gap-2 text-savings">
                    <CalendarIcon className="h-4 w-4" />
                    <h2 className="text-xs font-semibold uppercase tracking-wider">
                      Estimated delivery
                    </h2>
                  </div>
                  <p className="mt-2 font-display text-xl font-bold text-ink">
                    {estimatedDelivery}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {latestOrder.deliverySlot.title} ·{" "}
                    <span className="font-mono">{latestOrder.deliverySlot.window}</span>
                  </p>

                  <div className="mt-4 border-t border-border-subtle pt-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                      <MapPinIcon className="h-3.5 w-3.5 text-accent" />
                      <span>
                        Shipping to {latestOrder.address.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {latestOrder.address.fullName} · +91 {latestOrder.address.phone}
                      <br />
                      {latestOrder.address.line1}
                      {latestOrder.address.line2 ? `, ${latestOrder.address.line2}` : ""}
                      <br />
                      {latestOrder.address.city}, {latestOrder.address.state} –{" "}
                      {latestOrder.address.pincode}
                    </p>
                  </div>
                </section>

                {/* Final Paid Breakdown */}
                <section className="rounded-2xl border border-border-subtle bg-surface p-5">
                  <h2 className="font-display text-base font-bold text-ink">
                    Receipt breakdown
                  </h2>
                  <dl className="mt-3 space-y-2 border-b border-border-subtle pb-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-ink-secondary">Total MRP</dt>
                      <dd className="font-mono text-ink">
                        {formatINR(latestOrder.breakdown.totalMrp)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-ink-secondary">Discount on MRP</dt>
                      <dd className="font-mono font-semibold text-savings">
                        -{formatINR(latestOrder.breakdown.productDiscount)}
                      </dd>
                    </div>
                    {latestOrder.breakdown.couponDiscount > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-ink-secondary">
                          Coupon ({latestOrder.appliedCouponCode})
                        </dt>
                        <dd className="font-mono font-semibold text-savings">
                          -{formatINR(latestOrder.breakdown.couponDiscount)}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-ink-secondary">Delivery</dt>
                      <dd className="font-mono font-semibold text-savings">
                        {latestOrder.breakdown.deliveryFee === 0
                          ? "FREE"
                          : formatINR(latestOrder.breakdown.deliveryFee)}
                      </dd>
                    </div>
                  </dl>
                  <div className="flex items-baseline justify-between pt-3">
                    <span className="text-sm font-bold text-ink">
                      {latestOrder.paymentMethodType === "cod" ? "Total due" : "Total paid"}
                    </span>
                    <span className="font-mono text-lg font-bold tabular-nums text-ink">
                      {formatINR(latestOrder.breakdown.amountPayable)}
                    </span>
                  </div>
                  {latestOrder.breakdown.totalSavings > 0 && (
                    <p className="mt-2 rounded-xl bg-savings-soft px-3 py-1.5 text-center text-[11px] font-semibold text-savings">
                      Total saved on this order: {formatINR(latestOrder.breakdown.totalSavings)}
                    </p>
                  )}
                </section>
              </div>
            </div>

            {/* Primary Finish CTA — Clears Bag & Returns to Listing */}
            <div className="no-print flex flex-col items-center justify-center pt-2 text-center">
              <button
                type="button"
                onClick={handleContinueShopping}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-8 text-sm font-semibold text-canvas transition-colors hover:bg-accent"
              >
                <span>Continue shopping</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
              <p className="mt-2 text-[11px] text-ink-muted">
                Clears your bag and takes you back to the STRIDE. catalog
              </p>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
