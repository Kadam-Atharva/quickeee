"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  PlusIcon,
  StarIcon,
} from "@/components/Icons";
import type { Product } from "@/types/store";

interface ProductCardProps {
  product: Product;
  index: number;
  onQuickAdd: (product: Product, colorwayId: string) => void;
}

export function ProductCard({ product, index, onQuickAdd }: ProductCardProps) {
  const { isWishlisted, toggleWishlist, isHydrated } = useStore();
  const [selectedColorId, setSelectedColorId] = useState(product.colorways[0].id);
  const [slideIndex, setSlideIndex] = useState(0);
  const [dragDeltaX, setDragDeltaX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [heartPopKey, setHeartPopKey] = useState(0);

  const pointerStartX = useRef<number | null>(null);
  const activeColorway =
    product.colorways.find((c) => c.id === selectedColorId) ?? product.colorways[0];
  const discountPercent = getDiscountPercent(product.price, product.mrp);
  const wishlisted = isHydrated && isWishlisted(product.id);
  const totalSlides = product.angles.length;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    pointerStartX.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const rawDelta = e.clientX - pointerStartX.current;
    // Slight rubber-band resistance at carousel edges
    if (
      (slideIndex === 0 && rawDelta > 0) ||
      (slideIndex === totalSlides - 1 && rawDelta < 0)
    ) {
      setDragDeltaX(rawDelta * 0.35);
    } else {
      setDragDeltaX(rawDelta);
    }
  };

  const handlePointerUp = () => {
    if (pointerStartX.current === null) return;
    if (dragDeltaX < -42 && slideIndex < totalSlides - 1) {
      setSlideIndex((prev) => prev + 1);
    } else if (dragDeltaX > 42 && slideIndex > 0) {
      setSlideIndex((prev) => prev - 1);
    }
    pointerStartX.current = null;
    setIsDragging(false);
    setDragDeltaX(0);
  };

  const handleWishlistClick = () => {
    setHeartPopKey((k) => k + 1);
    toggleWishlist(product.id);
  };

  const stepSlide = (delta: number) => {
    setSlideIndex((prev) => Math.max(0, Math.min(totalSlides - 1, prev + delta)));
  };

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
      className="animate-card-rise group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-border-strong hover:shadow-lg hover:shadow-ink/[0.06]"
    >
      {/* Interactive Swipe / Hover Image Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative aspect-[3/4] w-full touch-pan-y select-none overflow-hidden bg-stage cursor-grab active:cursor-grabbing"
        aria-label={`${product.name} image gallery. Swipe left or right to inspect angles.`}
      >
        {/* Sliding multi-angle track */}
        <div
          className="flex h-full w-full"
          style={{
            transform: `translate3d(calc(-${slideIndex * 100}% + ${dragDeltaX}px), 0, 0)`,
            transition: isDragging
              ? "none"
              : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {product.angles.map((angle, idx) => (
            <div
              key={angle.label}
              className="relative h-full w-full shrink-0 overflow-hidden"
            >
              <div className="relative h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                <Image
                  src={product.image}
                  alt={`${product.alt} — ${angle.label} view`}
                  fill
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                  priority={index < 4 && idx === 0}
                  draggable={false}
                  style={{
                    objectPosition: angle.objectPosition,
                    transform: `scale(${angle.scale})`,
                    filter: activeColorway.filterStyle,
                  }}
                  className="object-cover"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Subtle Top Badge + Discount */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5 sm:top-3 sm:left-3">
          {product.badge && (
            <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase text-canvas shadow-sm">
              {product.badge}
            </span>
          )}
          {discountPercent >= 35 && (
            <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-semibold text-white shadow-sm">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-colors sm:top-3 sm:right-3 ${
            wishlisted
              ? "border-accent/20 bg-white/95 text-accent shadow-sm"
              : "border-black/5 bg-white/80 text-ink hover:bg-white"
          }`}
        >
          <span key={heartPopKey} className={heartPopKey > 0 ? "animate-heart-pop" : ""}>
            <HeartIcon className="h-[18px] w-[18px]" filled={wishlisted} />
          </span>
        </button>

        {/* Hover Desktop Carousel Arrows */}
        <div className="pointer-events-none absolute inset-x-2 top-1/2 hidden -translate-y-1/2 items-center justify-between opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:flex">
          <button
            type="button"
            onClick={() => stepSlide(-1)}
            disabled={slideIndex === 0}
            aria-label="Previous angle"
            className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur-sm transition-colors hover:bg-white disabled:opacity-35"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => stepSlide(1)}
            disabled={slideIndex === totalSlides - 1}
            aria-label="Next angle"
            className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur-sm transition-colors hover:bg-white disabled:opacity-35"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Angle Label + Pagination Dots */}
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between sm:inset-x-3 sm:bottom-3">
          <span className="rounded-full bg-white/85 px-2 py-0.5 font-mono text-[10px] font-medium text-ink-secondary backdrop-blur-sm">
            {product.angles[slideIndex].label}
          </span>
          <div className="flex items-center gap-1 rounded-full bg-ink/45 px-2 py-1 backdrop-blur-sm">
            {product.angles.map((angle, idx) => (
              <button
                key={angle.label}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`View ${angle.label} angle of ${product.name}`}
                aria-current={slideIndex === idx ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all ${
                  slideIndex === idx ? "w-4 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Product Meta & Pricing */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-ink-muted">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-ink-secondary">
            <StarIcon className="h-3 w-3 text-accent" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="mt-1 line-clamp-2 font-display text-[15px] font-bold leading-snug tracking-tight text-ink sm:text-[17px]">
          {product.name}
        </h3>

        {/* Colorway Swatches */}
        <div className="mt-2.5 flex items-center gap-2">
          <div className="flex items-center gap-1.5" role="radiogroup" aria-label={`Colorway for ${product.name}`}>
            {product.colorways.map((color) => {
              const selected = color.id === activeColorway.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={color.name}
                  title={color.name}
                  onClick={() => setSelectedColorId(color.id)}
                  className={`flex h-5 w-5 items-center justify-center rounded-full border transition-transform ${
                    selected
                      ? "scale-110 border-ink p-[2px]"
                      : "border-border-strong hover:scale-105"
                  }`}
                >
                  <span
                    className="h-full w-full rounded-full border border-black/10"
                    style={{ backgroundColor: color.hex }}
                  />
                </button>
              );
            })}
          </div>
          <span className="truncate text-[11px] text-ink-muted">
            {activeColorway.name}
          </span>
        </div>

        {/* Indian Currency Pricing Row */}
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-3">
          <span className="font-mono text-base font-semibold tabular-nums text-ink sm:text-lg">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price && (
            <>
              <span className="font-mono text-xs tabular-nums text-ink-muted line-through">
                {formatINR(product.mrp)}
              </span>
              <span className="rounded bg-savings-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-savings">
                {discountPercent}% OFF
              </span>
            </>
          )}
        </div>

        {/* Add to Bag trigger (opens Variant Sheet) */}
        <button
          type="button"
          onClick={() => onQuickAdd(product, activeColorway.id)}
          className="mt-3 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-ink px-3 text-xs font-semibold text-canvas transition-colors hover:bg-accent active:scale-[0.98] sm:text-sm"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Add to bag</span>
        </button>
      </div>
    </article>
  );
}
