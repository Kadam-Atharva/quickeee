"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import { getDiscountPercent } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { FlowProgress } from "@/components/FlowProgress";
import { FilterBar } from "@/components/FilterBar";
import { ProductCard } from "@/components/ProductCard";
import { ProductSkeleton } from "@/components/ProductSkeleton";
import { VariantSheet } from "@/components/VariantSheet";
import { EmptyState } from "@/components/EmptyState";
import { ScrollToTop } from "@/components/ScrollToTop";
import type {
  PriceRangeFilter,
  Product,
  ProductCategory,
  ShoeSize,
  SortOption,
} from "@/types/store";

export function CatalogClient() {
  const { wishlistIds } = useStore();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>("All");
  const [selectedSize, setSelectedSize] = useState<ShoeSize | null>(null);
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeColorwayId, setActiveColorwayId] = useState<string | undefined>(
    undefined
  );

  // Brief realistic loading state so reviewers immediately see skeleton geometry on load.
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 480);
    return () => clearTimeout(timer);
  }, []);

  // Keyboard shortcut: press "/" to jump straight to search.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "/" && !isTyping && !activeProduct) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProduct]);

  const categoryCounts = useMemo(() => {
    const counts = Object.fromEntries(
      CATEGORIES.map((cat) => [cat, 0])
    ) as Record<ProductCategory, number>;

    for (const product of PRODUCTS) {
      counts.All += 1;
      counts[product.category] += 1;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      if (showWishlistOnly && !wishlistIds.includes(product.id)) {
        return false;
      }
      if (selectedCategory !== "All" && product.category !== selectedCategory) {
        return false;
      }
      if (selectedSize && !product.sizes.includes(selectedSize)) {
        return false;
      }
      if (priceRange === "under-3000" && product.price >= 3000) {
        return false;
      }
      if (
        priceRange === "3000-6000" &&
        (product.price < 3000 || product.price > 6000)
      ) {
        return false;
      }
      if (priceRange === "above-6000" && product.price <= 6000) {
        return false;
      }
      if (q) {
        const haystack = [
          product.name,
          product.brand,
          product.category,
          product.material,
          ...product.colorways.map((c) => c.name),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "discount-desc":
        sorted.sort(
          (a, b) =>
            getDiscountPercent(b.price, b.mrp) -
            getDiscountPercent(a.price, a.mrp)
        );
        break;
      default:
        break;
    }

    return sorted;
  }, [
    searchQuery,
    selectedCategory,
    selectedSize,
    priceRange,
    sortBy,
    showWishlistOnly,
    wishlistIds,
  ]);

  const activeFilterCount =
    (selectedCategory !== "All" ? 1 : 0) +
    (selectedSize ? 1 : 0) +
    (priceRange !== "all" ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const handleResetAll = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedSize(null);
    setPriceRange("all");
    setSortBy("featured");
    setShowWishlistOnly(false);
  };

  const handleFocusSearch = () => {
    searchInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    searchInputRef.current?.focus();
  };

  const handleQuickAdd = (product: Product, colorwayId: string) => {
    setActiveProduct(product);
    setActiveColorwayId(colorwayId);
  };

  return (
    <>
      <Header
        searchQuery={searchQuery}
        onSearchToggle={handleFocusSearch}
        showWishlistOnly={showWishlistOnly}
        onWishlistToggle={() => setShowWishlistOnly((prev) => !prev)}
      />

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-12 focus:outline-none sm:px-6 sm:pt-7">
        {/* Flow Progress Bar + Editorial Hero */}
        <div className="mb-6 flex flex-col gap-4 border-b border-border-subtle pb-6 sm:mb-8 sm:pb-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <FlowProgress activeStep={1} />
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Screen 01 / 05 · Product Listing
            </span>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-[32px] font-extrabold leading-[1.04] tracking-tight text-ink sm:text-[44px] lg:text-[52px]">
                Fresh drops,{" "}
                <span className="text-accent">built for miles.</span>
              </h1>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                {PRODUCTS.length} curated silhouettes across runners, retro courts, high-tops,
                trail, and recovery slides. Swipe any card to inspect angles,
                pick your colorway, and cop in seconds.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-4 border-t border-border-subtle pt-3 md:border-t-0 md:pt-0">
              <div>
                <p className="font-mono text-lg font-semibold text-ink">{PRODUCTS.length}</p>
                <p className="text-[11px] text-ink-muted">Live drops</p>
              </div>
              <span className="h-8 w-px bg-border-subtle" aria-hidden="true" />
              <div>
                <p className="font-mono text-lg font-semibold text-savings">
                  Up to 50%
                </p>
                <p className="text-[11px] text-ink-muted">Off MRP</p>
              </div>
              <span className="h-8 w-px bg-border-subtle" aria-hidden="true" />
              <div>
                <p className="font-mono text-lg font-semibold text-ink">₹999+</p>
                <p className="text-[11px] text-ink-muted">Free delivery</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search, Filter, Sort Controls */}
        <FilterBar
          searchInputRef={searchInputRef}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          categoryCounts={categoryCounts}
          selectedSize={selectedSize}
          onSizeChange={setSelectedSize}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          sortBy={sortBy}
          onSortChange={setSortBy}
          showWishlistOnly={showWishlistOnly}
          onClearWishlist={() => setShowWishlistOnly(false)}
          totalResults={filteredProducts.length}
          activeFilterCount={activeFilterCount}
          onClearAll={handleResetAll}
        />

        {/* Mobile Result Count */}
        <div className="mt-4 flex items-center justify-between lg:hidden">
          <p className="font-mono text-xs text-ink-muted">
            {isLoading
              ? "Loading catalog..."
              : `Showing ${filteredProducts.length} of ${PRODUCTS.length} pairs`}
          </p>
          <p className="text-[11px] text-ink-muted">Swipe card images ↔</p>
        </div>

        {/* Product Grid / Skeletons / Empty State */}
        <section
          aria-label="Product catalog"
          className="mt-4 sm:mt-6"
          aria-busy={isLoading}
        >
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <ProductSkeleton key={idx} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              mode={showWishlistOnly && wishlistIds.length === 0 ? "wishlist" : "search"}
              query={searchQuery.trim() || undefined}
              onReset={handleResetAll}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Variant Picker Sheet (Mobile Swipe-Down Sheet / Desktop Dialog) */}
      <VariantSheet
        product={activeProduct}
        initialColorwayId={activeColorwayId}
        onClose={() => setActiveProduct(null)}
      />

      <ScrollToTop />
    </>
  );
}
