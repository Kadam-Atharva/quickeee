"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { formatINR, getDiscountPercent } from "@/lib/format";
import {
  ChevronDownIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/Icons";
import type { CartItem, Product } from "@/types/store";

interface BagItemCardProps {
  item: CartItem;
  product: Product;
  onUpdateQty: (itemKey: string, delta: number) => void;
  onRemove: (itemKey: string) => void;
  onMoveToWishlist: (itemKey: string) => void;
  onEditVariant: (item: CartItem, product: Product) => void;
}

const SWIPE_DELETE_THRESHOLD = 92;

export function BagItemCard({
  item,
  product,
  onUpdateQty,
  onRemove,
  onMoveToWishlist,
  onEditVariant,
}: BagItemCardProps) {
  const colorway =
    product.colorways.find((c) => c.id === item.colorwayId) ?? product.colorways[0];
  const discountPercent = getDiscountPercent(product.price, product.mrp);
  const linePrice = product.price * item.quantity;
  const lineMrp = product.mrp * item.quantity;
  const isLowStock = product.lowStockSizes.includes(item.size);

  // Horizontal swipe-left-to-remove gesture state
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const isHorizontalRef = useRef<boolean | null>(null);
  const [swipeX, setSwipeX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    isHorizontalRef.current = null;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null || startYRef.current === null) return;
    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;

    if (isHorizontalRef.current === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      isHorizontalRef.current = Math.abs(dx) > Math.abs(dy);
    }

    if (!isHorizontalRef.current) return;

    if (dx < 0) {
      setSwipeX(Math.max(-130, dx));
    } else {
      setSwipeX(Math.min(14, dx * 0.2));
    }
  };

  const handlePointerUp = () => {
    if (startXRef.current === null) return;
    if (swipeX <= -SWIPE_DELETE_THRESHOLD) {
      setSwipeX(-130);
      onRemove(item.key);
    } else {
      setSwipeX(0);
    }
    startXRef.current = null;
    startYRef.current = null;
    isHorizontalRef.current = null;
    setIsDragging(false);
  };

  const revealProgress = Math.min(1, Math.max(0, -swipeX / SWIPE_DELETE_THRESHOLD));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-accent">
      {/* Revealed Swipe-to-Remove Action Rail */}
      <div
        aria-hidden="true"
        style={{ opacity: Math.max(0.15, revealProgress) }}
        className="absolute inset-y-0 right-0 flex w-32 items-center justify-end pr-5 text-white"
      >
        <div className="flex flex-col items-center gap-1">
          <TrashIcon className="h-5 w-5" />
          <span className="text-[11px] font-semibold">
            {swipeX <= -SWIPE_DELETE_THRESHOLD ? "Release" : "Remove"}
          </span>
        </div>
      </div>

      {/* Foreground Card */}
      <article
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          transform: `translateX(${swipeX}px)`,
          transition: isDragging
            ? "none"
            : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative flex gap-3.5 bg-surface p-3.5 touch-pan-y select-none sm:gap-4 sm:p-4"
      >
        {/* Product Image */}
        <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-stage sm:h-32 sm:w-28">
          <Image
            src={product.image}
            alt={product.alt}
            fill
            sizes="112px"
            draggable={false}
            style={{ filter: colorway.filterStyle }}
            className="object-cover"
          />
          {discountPercent >= 35 && (
            <span className="absolute top-1.5 left-1.5 rounded-full bg-accent px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Item Info */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted sm:text-[11px]">
                {product.brand}
              </p>
              <h3 className="mt-0.5 truncate font-display text-[15px] font-bold leading-snug text-ink sm:text-lg">
                {product.name}
              </h3>
            </div>

            <div className="shrink-0 text-right">
              <p className="font-mono text-sm font-semibold tabular-nums text-ink sm:text-base">
                {formatINR(linePrice)}
              </p>
              {lineMrp > linePrice && (
                <p className="font-mono text-[11px] tabular-nums text-ink-muted line-through">
                  {formatINR(lineMrp)}
                </p>
              )}
            </div>
          </div>

          {/* Interactive Variant Selector Pill */}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onEditVariant(item, product)}
              aria-label={`Change variant for ${product.name}, currently ${colorway.name}, ${item.size}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs font-medium text-ink transition-colors hover:border-ink"
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                style={{ backgroundColor: colorway.hex }}
              />
              <span className="max-w-[110px] truncate sm:max-w-none">{colorway.name}</span>
              <span className="text-border-strong">·</span>
              <span className="font-mono font-semibold">{item.size}</span>
              <ChevronDownIcon className="h-3.5 w-3.5 text-ink-muted" />
            </button>

            {isLowStock && (
              <span className="text-[11px] font-semibold text-accent">
                Only 2 left
              </span>
            )}
          </div>

          {/* Unit Price Hint for Qty > 1 */}
          {item.quantity > 1 && (
            <p className="mt-1 font-mono text-[11px] text-ink-muted">
              {formatINR(product.price)} × {item.quantity}
              {discountPercent > 0 ? ` · ${discountPercent}% off MRP` : ""}
            </p>
          )}

          {/* Bottom Controls: Stepper + Wishlist / Remove */}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
            {/* Quantity Stepper */}
            <div
              className="inline-flex h-9 items-center rounded-xl border border-border-subtle bg-canvas"
              role="group"
              aria-label={`Quantity for ${product.name}`}
            >
              <button
                type="button"
                onClick={() =>
                  item.quantity === 1
                    ? onRemove(item.key)
                    : onUpdateQty(item.key, -1)
                }
                aria-label={
                  item.quantity === 1
                    ? `Remove ${product.name} from bag`
                    : `Decrease quantity of ${product.name}`
                }
                className="flex h-9 w-9 items-center justify-center rounded-l-xl text-ink transition-colors hover:bg-stage hover:text-accent"
              >
                {item.quantity === 1 ? (
                  <TrashIcon className="h-3.5 w-3.5" />
                ) : (
                  <MinusIcon className="h-3.5 w-3.5" />
                )}
              </button>

              <span
                aria-live="polite"
                className="min-w-7 text-center font-mono text-xs font-semibold tabular-nums text-ink"
              >
                {item.quantity}
              </span>

              <button
                type="button"
                onClick={() => onUpdateQty(item.key, 1)}
                disabled={item.quantity >= 10}
                aria-label={`Increase quantity of ${product.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-r-xl text-ink transition-colors hover:bg-stage disabled:opacity-35"
              >
                <PlusIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Secondary actions */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onMoveToWishlist(item.key)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-stage hover:text-ink"
              >
                <HeartIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Move to wishlist</span>
                <span className="sm:hidden">Save</span>
              </button>
              <button
                type="button"
                onClick={() => onRemove(item.key)}
                aria-label={`Remove ${product.name}`}
                className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-accent/10 hover:text-accent"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Remove</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
