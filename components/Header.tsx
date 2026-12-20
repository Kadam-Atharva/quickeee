"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { BagIcon, HeartIcon, SearchIcon, TruckIcon } from "@/components/Icons";
import { formatINR } from "@/lib/format";

interface HeaderProps {
  searchQuery?: string;
  onSearchToggle?: () => void;
  showWishlistOnly?: boolean;
  onWishlistToggle?: () => void;
}

export function Header({
  onSearchToggle,
  showWishlistOnly = false,
  onWishlistToggle,
}: HeaderProps) {
  const { pricing, wishlistIds, isHydrated, bagBumpCount } = useStore();
  const displayBagCount = isHydrated ? pricing.itemCount : 0;
  const displayWishCount = isHydrated ? wishlistIds.length : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-canvas/92 backdrop-blur-md">
      {/* Dynamic Free Delivery Ticker */}
      <div className="bg-ink text-canvas">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between gap-3 px-4 text-[11px] sm:px-6 sm:text-xs">
          <p className="flex min-w-0 items-center gap-1.5 truncate font-medium">
            <TruckIcon className="h-3.5 w-3.5 shrink-0 text-accent" />
            {isHydrated && pricing.itemCount > 0 ? (
              pricing.qualifiesForFreeDelivery ? (
                <span>Free express delivery unlocked on your bag</span>
              ) : (
                <span>
                  Add{" "}
                  <strong className="font-mono font-semibold text-white">
                    {formatINR(pricing.amountForFreeDelivery)}
                  </strong>{" "}
                  more for free delivery
                </span>
              )
            ) : (
              <span>Free express delivery on orders above ₹999 · Use FIRST200 for ₹200 off</span>
            )}
          </p>
          <span className="hidden shrink-0 font-mono text-[10px] tracking-wider uppercase text-canvas/70 sm:inline">
            Drop Season 2026
          </span>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="group inline-flex shrink-0 items-baseline gap-1 rounded-md focus-visible:outline-offset-4"
          aria-label="STRIDE home"
        >
          <span className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[26px]">
            STRIDE
          </span>
          <span className="h-2 w-2 rounded-full bg-accent transition-transform duration-200 group-hover:scale-125" />
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {onSearchToggle && (
            <button
              type="button"
              onClick={onSearchToggle}
              aria-label="Focus search bar"
              className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-border-subtle bg-surface px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
            >
              <SearchIcon className="h-4 w-4 text-ink" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border border-border-subtle bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink-muted md:inline">
                /
              </kbd>
            </button>
          )}

          {onWishlistToggle && (
            <button
              type="button"
              onClick={onWishlistToggle}
              aria-pressed={showWishlistOnly}
              aria-label={showWishlistOnly ? "Show all products" : "Show saved wishlist"}
              className={`relative inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                showWishlistOnly
                  ? "border-accent bg-accent text-white"
                  : "border-border-subtle bg-surface text-ink hover:border-border-strong"
              }`}
            >
              <HeartIcon
                className="h-[18px] w-[18px]"
                filled={showWishlistOnly}
              />
              <span className="hidden sm:inline">Saved</span>
              {displayWishCount > 0 && (
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[10px] font-semibold ${
                    showWishlistOnly
                      ? "bg-white text-accent"
                      : "bg-ink text-canvas"
                  }`}
                >
                  {displayWishCount}
                </span>
              )}
            </button>
          )}

          <Link
            href="/bag"
            aria-label={`Shopping bag with ${displayBagCount} ${displayBagCount === 1 ? "item" : "items"}${
              displayBagCount > 0 ? `, total ${formatINR(pricing.amountPayable)}` : ""
            }`}
            className="relative inline-flex h-11 items-center gap-2 rounded-full bg-ink px-3.5 text-xs font-semibold text-canvas transition-colors hover:bg-ink/90 sm:px-4 sm:text-sm"
          >
            <BagIcon className="h-[18px] w-[18px]" />
            <span className="hidden sm:inline">Bag</span>
            <span
              key={bagBumpCount}
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 font-mono text-[11px] font-semibold text-white ${
                bagBumpCount > 0 ? "animate-bag-bump" : ""
              }`}
            >
              {displayBagCount}
            </span>
            {displayBagCount > 0 && (
              <span className="hidden border-l border-canvas/25 pl-2 font-mono text-xs font-semibold tabular-nums text-canvas md:inline">
                {formatINR(pricing.amountPayable)}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
