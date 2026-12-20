"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/Header";
import { FlowProgress } from "@/components/FlowProgress";
import { BagItemCard } from "@/components/BagItemCard";
import { PriceSummary } from "@/components/PriceSummary";
import { VariantSheet } from "@/components/VariantSheet";
import {
  ArrowRightIcon,
  BagIcon,
  CheckIcon,
  PlusIcon,
  TruckIcon,
} from "@/components/Icons";
import { useStore } from "@/context/StoreContext";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS, PRODUCTS_BY_ID } from "@/data/products";
import { formatINR } from "@/lib/format";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/pricing";
import type { CartItem, Product, ShoeSize } from "@/types/store";

export function BagClient() {
  const {
    cartItems,
    wishlistIds,
    appliedCoupon,
    pricing,
    isHydrated,
    updateQuantity,
    changeCartItemVariant,
    removeFromCart,
    moveToWishlist,
    removeCoupon,
    addToCart,
    clearCart,
  } = useStore();

  const [editingEntry, setEditingEntry] = useState<{
    item: CartItem;
    product: Product;
  } | null>(null);

  const availableCouponsCount = useMemo(
    () => COUPONS.filter((c) => pricing.subtotal >= c.minOrder).length,
    [pricing.subtotal]
  );

  // Quick-add suggestion to help users cross the ₹999 free delivery bar
  const freeDeliverySuggestion = useMemo(() => {
    if (pricing.qualifiesForFreeDelivery || pricing.itemCount === 0) return null;
    const inBagIds = new Set(cartItems.map((i) => i.productId));
    return (
      PRODUCTS.find(
        (p) => !inBagIds.has(p.id) && p.price >= pricing.amountForFreeDelivery
      ) ?? PRODUCTS.find((p) => p.price >= pricing.amountForFreeDelivery) ?? null
    );
  }, [cartItems, pricing.amountForFreeDelivery, pricing.itemCount, pricing.qualifiesForFreeDelivery]);

  const savedWishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => PRODUCTS_BY_ID.get(id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4),
    [wishlistIds]
  );

  const deliveryProgressPct = Math.min(
    100,
    Math.round((pricing.subtotal / (FREE_DELIVERY_THRESHOLD + 1)) * 100)
  );

  const handleConfirmVariantEdit = (colorwayId: string, size: ShoeSize) => {
    if (!editingEntry) return;
    changeCartItemVariant(editingEntry.item.key, colorwayId, size);
  };

  return (
    <>
      <Header />

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-28 focus:outline-none sm:px-6 sm:pt-7 lg:pb-14">
        {/* Flow Progress Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <FlowProgress activeStep={2} />
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Screen 02 / 05 · Shopping Bag
          </span>
        </div>

        {/* Loading skeleton before client storage hydration */}
        {!isHydrated ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7 xl:col-span-8">
              <div className="skeleton-shimmer h-16 rounded-2xl" />
              <div className="skeleton-shimmer h-36 rounded-2xl" />
              <div className="skeleton-shimmer h-36 rounded-2xl" />
            </div>
            <div className="space-y-4 lg:col-span-5 xl:col-span-4">
              <div className="skeleton-shimmer h-24 rounded-2xl" />
              <div className="skeleton-shimmer h-72 rounded-2xl" />
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          /* Empty Bag State */
          <section className="mx-auto max-w-2xl py-6 text-center sm:py-10">
            <div className="rounded-3xl border border-dashed border-border-strong bg-surface px-6 py-12 sm:px-10 sm:py-16">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-stage text-ink">
                <BagIcon className="h-7 w-7 text-accent" />
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Your bag is empty
              </h1>
              <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-ink-secondary">
                Looks like you haven&apos;t added any drops yet. Browse 13
                fresh pairs with free express delivery above ₹999.
              </p>

              <Link
                href="/"
                className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-sm font-semibold text-canvas transition-colors hover:bg-accent"
              >
                <span>Explore drops</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            {/* Quick-add saved wishlist items if user has any */}
            {savedWishlistProducts.length > 0 && (
              <div className="mt-8 text-left">
                <h2 className="mb-3 font-display text-lg font-bold text-ink">
                  From your wishlist
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {savedWishlistProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface"
                    >
                      <div className="relative aspect-[3/4] bg-stage">
                        <Image
                          src={product.image}
                          alt={product.alt}
                          fill
                          sizes="(max-width: 639px) 50vw, 180px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-2.5">
                        <p className="truncate text-xs font-semibold text-ink">
                          {product.name}
                        </p>
                        <p className="mt-0.5 font-mono text-xs font-semibold text-ink-secondary">
                          {formatINR(product.price)}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart(
                              product.id,
                              product.colorways[0].id,
                              product.sizes[0],
                              1
                            )
                          }
                          className="mt-2 inline-flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-ink text-[11px] font-semibold text-canvas transition-colors hover:bg-accent"
                        >
                          <PlusIcon className="h-3.5 w-3.5" />
                          <span>Add {product.sizes[0]}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        ) : (
          /* Active Bag Layout */
          <div>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  Your bag{" "}
                  <span className="font-mono text-xl font-semibold text-ink-muted sm:text-2xl">
                    ({pricing.itemCount})
                  </span>
                </h1>
                <p className="mt-1 text-xs text-ink-muted sm:text-sm">
                  Tap any variant pill to swap size or colorway · Swipe left on a card to remove
                </p>
              </div>
              <div className="flex items-center gap-4">
                {cartItems.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => clearCart(true)}
                    className="text-xs font-medium text-ink-muted underline underline-offset-4 transition-colors hover:text-accent sm:text-sm"
                  >
                    Clear bag
                  </button>
                )}
                <Link
                  href="/"
                  className="text-xs font-semibold text-accent underline underline-offset-4 hover:text-accent-dark sm:text-sm"
                >
                  Continue shopping
                </Link>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Free Delivery Bar + Items List */}
              <div className="space-y-4 lg:col-span-7 xl:col-span-8">
                {/* Free Delivery Progress Bar */}
                <div
                  className={`rounded-2xl border p-4 ${
                    pricing.qualifiesForFreeDelivery
                      ? "border-savings/30 bg-savings-soft/70"
                      : "border-border-subtle bg-surface"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-2 text-xs font-semibold text-ink sm:text-sm">
                      {pricing.qualifiesForFreeDelivery ? (
                        <>
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-savings text-white">
                            <CheckIcon className="h-3.5 w-3.5" />
                          </span>
                          <span className="text-savings">
                            Free express delivery unlocked!
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                            <TruckIcon className="h-3.5 w-3.5" />
                          </span>
                          <span>
                            Add{" "}
                            <strong className="font-mono font-bold text-accent">
                              {formatINR(pricing.amountForFreeDelivery)}
                            </strong>{" "}
                            more for free delivery
                          </span>
                        </>
                      )}
                    </p>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-ink-muted">
                      {deliveryProgressPct}%
                    </span>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stage">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${
                        pricing.qualifiesForFreeDelivery
                          ? "bg-savings"
                          : "bg-accent"
                      }`}
                      style={{ width: `${deliveryProgressPct}%` }}
                    />
                  </div>

                  {/* Smart 1-tap upsell to unlock free delivery */}
                  {freeDeliverySuggestion && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas p-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="relative h-11 w-10 shrink-0 overflow-hidden rounded-lg bg-stage">
                          <Image
                            src={freeDeliverySuggestion.image}
                            alt={freeDeliverySuggestion.alt}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">
                            Top-up: {freeDeliverySuggestion.name}
                          </p>
                          <p className="font-mono text-[11px] text-ink-secondary">
                            {formatINR(freeDeliverySuggestion.price)} · Unlocks free shipping
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(
                            freeDeliverySuggestion.id,
                            freeDeliverySuggestion.colorways[0].id,
                            freeDeliverySuggestion.sizes[0],
                            1
                          )
                        }
                        className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-ink px-3 text-xs font-semibold text-canvas transition-colors hover:bg-accent"
                      >
                        <PlusIcon className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Bag Items List */}
                <div className="space-y-3">
                  {cartItems.map((item) => {
                    const product = PRODUCTS_BY_ID.get(item.productId);
                    if (!product) return null;
                    return (
                      <BagItemCard
                        key={item.key}
                        item={item}
                        product={product}
                        onUpdateQty={updateQuantity}
                        onRemove={removeFromCart}
                        onMoveToWishlist={moveToWishlist}
                        onEditVariant={(targetItem, targetProduct) =>
                          setEditingEntry({ item: targetItem, product: targetProduct })
                        }
                      />
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Sticky Coupons + Price Breakdown */}
              <aside className="lg:sticky lg:top-[116px] lg:col-span-5 xl:col-span-4">
                <PriceSummary
                  pricing={pricing}
                  appliedCoupon={appliedCoupon}
                  onRemoveCoupon={removeCoupon}
                  availableCouponsCount={availableCouponsCount}
                />
              </aside>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Checkout Bar (sits cleanly above always-visible footer) */}
      {isHydrated && cartItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-10 z-30 border-t border-border-subtle bg-surface/95 px-4 py-3 shadow-[0_-8px_24px_rgba(20,20,19,0.08)] backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-ink-muted">
                Amount payable
                {pricing.totalSavings > 0 && (
                  <span className="ml-1.5 font-semibold text-savings">
                    (Save {formatINR(pricing.totalSavings)})
                  </span>
                )}
              </p>
              <p className="font-mono text-xl font-bold tabular-nums text-ink">
                {formatINR(pricing.amountPayable)}
              </p>
            </div>

            <Link
              href="/checkout"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-canvas transition-colors hover:bg-accent"
            >
              <span>Checkout</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Reusable Variant Editor Sheet (Swipe-down-to-dismiss!) */}
      <VariantSheet
        product={editingEntry?.product ?? null}
        initialColorwayId={editingEntry?.item.colorwayId}
        initialSize={editingEntry?.item.size ?? null}
        mode="edit"
        onConfirm={handleConfirmVariantEdit}
        onClose={() => setEditingEntry(null)}
      />
    </>
  );
}
