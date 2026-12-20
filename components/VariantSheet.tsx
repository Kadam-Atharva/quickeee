"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { CheckIcon, CloseIcon, StarIcon } from "@/components/Icons";
import type { Product, ShoeSize } from "@/types/store";

interface VariantSheetProps {
  product: Product | null;
  initialColorwayId?: string;
  initialSize?: ShoeSize | null;
  mode?: "add" | "edit";
  onConfirm?: (colorwayId: string, size: ShoeSize) => void;
  onClose: () => void;
}

export function VariantSheet({
  product,
  initialColorwayId,
  initialSize = null,
  mode = "add",
  onConfirm,
  onClose,
}: VariantSheetProps) {
  if (!product) return null;

  return (
    <VariantSheetContent
      key={`${mode}__${product.id}__${initialColorwayId ?? product.colorways[0].id}__${initialSize ?? "none"}`}
      product={product}
      initialColorwayId={initialColorwayId}
      initialSize={initialSize}
      mode={mode}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}

function VariantSheetContent({
  product,
  initialColorwayId,
  initialSize,
  mode,
  onConfirm,
  onClose,
}: {
  product: Product;
  initialColorwayId?: string;
  initialSize: ShoeSize | null;
  mode: "add" | "edit";
  onConfirm?: (colorwayId: string, size: ShoeSize) => void;
  onClose: () => void;
}) {
  const { addToCart } = useStore();
  const [selectedColorId, setSelectedColorId] = useState(
    initialColorwayId ?? product.colorways[0].id
  );
  const [selectedSize, setSelectedSize] = useState<ShoeSize | null>(initialSize);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Swipe-down-to-dismiss state for mobile bottom sheet gesture
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const activeColorway =
    product.colorways.find((c) => c.id === selectedColorId) ?? product.colorways[0];
  const discountPercent = getDiscountPercent(product.price, product.mrp);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    startYRef.current = e.clientY;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startYRef.current === null) return;
    const delta = e.clientY - startYRef.current;
    if (delta > 0) {
      setDragY(delta);
    } else {
      // Gentle rubber band when pulling upward
      setDragY(delta * 0.12);
    }
  };

  const handleDragEnd = () => {
    if (startYRef.current === null) return;
    if (dragY > 110) {
      onClose();
    } else {
      setDragY(0);
    }
    startYRef.current = null;
    setIsDragging(false);
  };

  const handleAdd = () => {
    if (!selectedSize) {
      setSizeError("Please pick a UK size before continuing.");
      return;
    }
    setSizeError(null);
    if (mode === "edit" && onConfirm) {
      onConfirm(activeColorway.id, selectedSize);
      setAddedFeedback(true);
      setTimeout(() => onClose(), 220);
      return;
    }
    addToCart(product.id, activeColorway.id, selectedSize, 1);
    setAddedFeedback(true);
    setTimeout(() => {
      onClose();
    }, 360);
  };

  const backdropOpacity = Math.max(0.2, 1 - Math.max(0, dragY) / 360);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-sheet-title"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{ opacity: backdropOpacity }}
        className="fixed inset-0 bg-ink/55 backdrop-blur-[2px] transition-opacity"
      />

      {/* Sheet / Dialog */}
      <div
        style={{
          transform: `translateY(${Math.max(0, dragY)}px)`,
          transition: isDragging ? "none" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="animate-sheet-up relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-border-subtle bg-canvas shadow-2xl sm:rounded-3xl"
      >
        {/* Mobile Drag Handle */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="flex cursor-grab touch-none flex-col items-center pt-3 pb-2 active:cursor-grabbing sm:hidden"
        >
          <span className="h-1.5 w-11 rounded-full bg-border-strong" />
          <span className="sr-only">Swipe down to close</span>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close variant picker"
          className="absolute top-3.5 right-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink transition-colors hover:border-ink"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-5 pt-2 pb-5 sm:p-6">
          {/* Product Header */}
          <div className="flex gap-4 pr-10">
            <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl border border-border-subtle bg-stage">
              <Image
                src={product.image}
                alt={product.alt}
                fill
                sizes="96px"
                style={{ filter: activeColorway.filterStyle }}
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  {product.brand}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-secondary">
                  <StarIcon className="h-3 w-3 text-accent" />
                  {product.rating} ({product.reviewCount})
                </span>
              </div>

              <h2
                id="variant-sheet-title"
                className="mt-1 font-display text-xl font-bold leading-tight text-ink"
              >
                {product.name}
              </h2>

              <div className="mt-2 flex flex-wrap items-baseline gap-2">
                <span className="font-mono text-lg font-semibold tabular-nums text-ink">
                  {formatINR(product.price)}
                </span>
                <span className="font-mono text-xs tabular-nums text-ink-muted line-through">
                  {formatINR(product.mrp)}
                </span>
                <span className="rounded bg-savings-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-savings">
                  {discountPercent}% OFF
                </span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
            {product.description}
          </p>

          {/* Specs pill row */}
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
              {product.material}
            </span>
            <span className="rounded-full border border-border-subtle bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-secondary">
              {product.weightGrams}g / shoe
            </span>
          </div>

          {/* Colorway Picker */}
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Colorway:{" "}
              <span className="normal-case tracking-normal text-ink">
                {activeColorway.name}
              </span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {product.colorways.map((color) => {
                const selected = color.id === activeColorway.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedColorId(color.id)}
                    className={`inline-flex h-11 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-all ${
                      selected
                        ? "border-ink bg-ink text-canvas shadow-sm"
                        : "border-border-subtle bg-surface text-ink hover:border-border-strong"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Picker */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Select Size (UK)
              </p>
              {selectedSize && product.lowStockSizes.includes(selectedSize) && (
                <span className="text-xs font-semibold text-accent">
                  Only 2 left in stock
                </span>
              )}
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {product.sizes.map((size) => {
                const selected = selectedSize === size;
                const lowStock = product.lowStockSizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedSize(size);
                      setSizeError(null);
                    }}
                    className={`relative flex h-12 flex-col items-center justify-center rounded-xl border font-mono text-xs font-semibold transition-all ${
                      selected
                        ? "border-ink bg-ink text-canvas shadow-sm"
                        : sizeError
                          ? "border-accent/50 bg-surface text-ink hover:border-accent"
                          : "border-border-subtle bg-surface text-ink hover:border-border-strong"
                    }`}
                  >
                    <span>{size}</span>
                    {lowStock && !selected && (
                      <span className="mt-0.5 font-sans text-[9px] font-semibold text-accent">
                        Low
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {sizeError && (
              <p role="alert" className="mt-2.5 text-xs font-semibold text-accent">
                {sizeError}
              </p>
            )}
          </div>
        </div>

        {/* Sticky CTA Footer */}
        <div className="border-t border-border-subtle bg-surface px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={handleAdd}
            disabled={addedFeedback}
            className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all ${
              addedFeedback
                ? "bg-savings text-white"
                : "bg-ink text-canvas hover:bg-accent active:scale-[0.99]"
            }`}
          >
            {addedFeedback ? (
              <>
                <CheckIcon className="h-4 w-4" />
                <span>{mode === "edit" ? "Variant updated" : "Added to bag"}</span>
              </>
            ) : mode === "edit" ? (
              <span>Update variant</span>
            ) : (
              <span>
                Add to bag ·{" "}
                <span className="font-mono">{formatINR(product.price)}</span>
              </span>
            )}
          </button>
          <p className="mt-2 text-center text-[11px] text-ink-muted">
            {product.price > 999
              ? "Eligible for free express delivery · 7-day easy swap"
              : `Add ₹${1000 - product.price} more across your bag for free delivery`}
          </p>
        </div>
      </div>
    </div>
  );
}
