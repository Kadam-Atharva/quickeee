"use client";

import React, { useState } from "react";
import { formatINR } from "@/lib/format";
import {
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CopyIcon,
  LockIcon,
  SparkleIcon,
} from "@/components/Icons";
import type { Coupon } from "@/types/store";

interface CouponCardProps {
  coupon: Coupon;
  subtotal: number;
  savingsAmount: number;
  isAvailable: boolean;
  isBestOffer: boolean;
  isApplied: boolean;
  hasAnotherApplied: boolean;
  onApply: (coupon: Coupon) => void;
  onRemove: () => void;
  onCopied: (code: string) => void;
}

export function CouponCard({
  coupon,
  subtotal,
  savingsAmount,
  isAvailable,
  isBestOffer,
  isApplied,
  hasAnotherApplied,
  onApply,
  onRemove,
  onCopied,
}: CouponCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const shortfall = Math.max(0, coupon.minOrder - subtotal);
  const unlockProgress = Math.min(
    100,
    coupon.minOrder > 0 ? Math.round((subtotal / coupon.minOrder) * 100) : 100
  );
  const termsId = `coupon-terms-${coupon.code}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
    } catch {
      // Fallback for older/non-HTTPS clipboard contexts
      const textarea = document.createElement("textarea");
      textarea.value = coupon.code;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
      } catch {
        // Ignore copy failure silently
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onCopied(coupon.code);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border transition-all ${
        isApplied
          ? "border-savings bg-savings-soft/45 shadow-sm"
          : isBestOffer && isAvailable
            ? "border-accent bg-surface shadow-md shadow-accent/[0.08]"
            : isAvailable
              ? "border-border-subtle bg-surface hover:border-border-strong"
              : "border-border-subtle bg-surface/75"
      }`}
    >
      {/* Best Offer / Applied Highlight Strip */}
      {isBestOffer && isAvailable && !isApplied && (
        <div className="flex items-center justify-between bg-accent px-4 py-1.5 text-[11px] font-semibold text-white">
          <span className="inline-flex items-center gap-1.5">
            <SparkleIcon className="h-3.5 w-3.5" />
            <span>Best offer for your bag</span>
          </span>
          <span className="font-mono">Save {formatINR(savingsAmount)}</span>
        </div>
      )}

      {isApplied && (
        <div className="flex items-center justify-between bg-savings px-4 py-1.5 text-[11px] font-semibold text-white">
          <span className="inline-flex items-center gap-1.5">
            <CheckIcon className="h-3.5 w-3.5" />
            <span>Applied to your bag</span>
          </span>
          <span className="font-mono">Saving {formatINR(savingsAmount)}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row">
        {/* Left Ticket Value Stub */}
        <div
          className={`flex shrink-0 items-center justify-between border-b border-dashed px-4 py-3 sm:w-32 sm:flex-col sm:justify-center sm:border-r sm:border-b-0 sm:px-3 sm:py-4 sm:text-center ${
            isAvailable
              ? isApplied
                ? "border-savings/30 bg-savings-soft/60 text-savings"
                : "border-border-strong bg-stage/70 text-ink"
              : "border-border-subtle bg-stage/40 text-ink-muted"
          }`}
        >
          <div>
            <p className="font-display text-2xl font-extrabold leading-none tracking-tight sm:text-[26px]">
              {coupon.type === "flat"
                ? formatINR(coupon.value)
                : `${coupon.value}%`}
            </p>
            <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-wider">
              {coupon.type === "flat"
                ? "Flat off"
                : coupon.maxDiscount
                  ? `Up to ${formatINR(coupon.maxDiscount)}`
                  : "Off"}
            </p>
          </div>

          <span className="rounded-full border border-current/20 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider sm:mt-2">
            {coupon.type === "flat" ? "Flat" : "Percent"}
          </span>
        </div>

        {/* Main Ticket Body */}
        <div className="flex min-w-0 flex-1 flex-col p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              {/* Code Pill + Copy Button */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-lg border border-dashed px-2.5 py-1 font-mono text-xs font-bold tracking-wider ${
                    isAvailable
                      ? "border-ink/40 bg-canvas text-ink"
                      : "border-border-strong bg-canvas/60 text-ink-muted"
                  }`}
                >
                  {coupon.code}
                </span>

                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={`Copy coupon code ${coupon.code}`}
                  className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold text-ink-secondary transition-colors hover:bg-stage hover:text-ink"
                >
                  {copied ? (
                    <>
                      <CheckIcon className="h-3.5 w-3.5 text-savings" />
                      <span className="text-savings">Copied</span>
                    </>
                  ) : (
                    <>
                      <CopyIcon className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <h3
                className={`mt-2 font-display text-base font-bold leading-snug sm:text-lg ${
                  isAvailable ? "text-ink" : "text-ink-secondary"
                }`}
              >
                {coupon.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-[13px]">
                {coupon.description}
              </p>
            </div>

            {/* Action CTA */}
            <div className="shrink-0">
              {isApplied ? (
                <button
                  type="button"
                  onClick={onRemove}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-savings/40 bg-white px-4 text-xs font-semibold text-savings transition-colors hover:border-accent hover:text-accent"
                >
                  Remove
                </button>
              ) : isAvailable ? (
                <button
                  type="button"
                  onClick={() => onApply(coupon)}
                  className={`inline-flex h-10 items-center justify-center rounded-xl px-4 text-xs font-semibold transition-colors ${
                    isBestOffer
                      ? "bg-accent text-white hover:bg-accent-dark"
                      : "bg-ink text-canvas hover:bg-accent"
                  }`}
                >
                  {hasAnotherApplied ? "Switch" : "Apply"}
                </button>
              ) : (
                <span className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-canvas px-3 text-xs font-semibold text-ink-muted">
                  <LockIcon className="h-3.5 w-3.5" />
                  <span>Locked</span>
                </span>
              )}
            </div>
          </div>

          {/* Meta Row: Min Order + Expiry + Calculated Savings */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-muted">
            <span>
              Min order:{" "}
              <strong className="font-mono font-semibold text-ink-secondary">
                {formatINR(coupon.minOrder)}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-3 w-3" />
              <span>Expires {coupon.expiry}</span>
            </span>
            {isAvailable && savingsAmount > 0 && !isApplied && (
              <span className="font-mono font-semibold text-savings">
                Saves {formatINR(savingsAmount)}
              </span>
            )}
          </div>

          {/* Unavailable Reason + Unlock Progress */}
          {!isAvailable && (
            <div className="mt-3 rounded-xl border border-border-subtle bg-canvas px-3 py-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <p className="font-semibold text-accent">
                  Add{" "}
                  <span className="font-mono">{formatINR(shortfall)}</span>{" "}
                  more to unlock
                </p>
                <span className="font-mono text-[10px] font-semibold text-ink-muted">
                  {unlockProgress}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stage">
                <div
                  className="h-full rounded-full bg-accent/70 transition-all duration-500"
                  style={{ width: `${unlockProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Expand / Collapse Terms */}
          <div className="mt-3 border-t border-border-subtle pt-2.5">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={termsId}
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary transition-colors hover:text-ink"
            >
              <span>{expanded ? "Hide terms" : "Terms & conditions"}</span>
              <ChevronDownIcon
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  expanded ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              id={termsId}
              className={`grid transition-all duration-250 ease-out ${
                expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <ul className="mt-2 space-y-1 pl-4 text-xs leading-relaxed text-ink-secondary list-disc">
                  {coupon.terms.map((term) => (
                    <li key={term}>{term}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
