"use client";

import React, { useState } from "react";
import { ALL_SIZES, CATEGORIES } from "@/data/products";
import {
  ChevronDownIcon,
  CloseIcon,
  SearchIcon,
  SlidersIcon,
} from "@/components/Icons";
import type {
  PriceRangeFilter,
  ProductCategory,
  ShoeSize,
  SortOption,
} from "@/types/store";

interface FilterBarProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: ProductCategory;
  onCategoryChange: (cat: ProductCategory) => void;
  categoryCounts: Record<ProductCategory, number>;
  selectedSize: ShoeSize | null;
  onSizeChange: (size: ShoeSize | null) => void;
  priceRange: PriceRangeFilter;
  onPriceRangeChange: (range: PriceRangeFilter) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  showWishlistOnly: boolean;
  onClearWishlist: () => void;
  totalResults: number;
  activeFilterCount: number;
  onClearAll: () => void;
}

const PRICE_RANGES: Array<{ value: PriceRangeFilter; label: string }> = [
  { value: "all", label: "Any price" },
  { value: "under-3000", label: "Under ₹3,000" },
  { value: "3000-6000", label: "₹3,000 – ₹6,000" },
  { value: "above-6000", label: "Above ₹6,000" },
];

export function FilterBar({
  searchInputRef,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categoryCounts,
  selectedSize,
  onSizeChange,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortChange,
  showWishlistOnly,
  onClearWishlist,
  totalResults,
  activeFilterCount,
  onClearAll,
}: FilterBarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  return (
    <section aria-label="Search, filter, and sort products" className="space-y-4">
      {/* Row 1: Search + Filter toggle + Sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <label htmlFor="catalog-search" className="sr-only">
            Search sneakers by name, brand, category, or colorway
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            ref={searchInputRef}
            id="catalog-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search KOVA, runners, suede, slides..."
            className="h-11 w-full rounded-full border border-border-subtle bg-surface pr-10 pl-10 text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-border-strong focus:border-ink focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search query"
              className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-stage hover:text-ink"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="advanced-filters-panel"
            className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors sm:text-sm ${
              filtersOpen || selectedSize || priceRange !== "all"
                ? "border-ink bg-ink text-canvas"
                : "border-border-subtle bg-surface text-ink hover:border-border-strong"
            }`}
          >
            <SlidersIcon className="h-4 w-4" />
            <span>Filters</span>
            {(selectedSize ? 1 : 0) + (priceRange !== "all" ? 1 : 0) > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 font-mono text-[10px] font-semibold text-white">
                {(selectedSize ? 1 : 0) + (priceRange !== "all" ? 1 : 0)}
              </span>
            )}
          </button>

          <div className="relative flex-1 sm:flex-none">
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="h-11 w-full appearance-none rounded-full border border-border-subtle bg-surface pr-9 pl-4 text-xs font-semibold text-ink transition-colors hover:border-border-strong focus:border-ink focus:outline-none sm:w-auto sm:text-sm"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount-desc">Discount: Best Deals</option>
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          </div>
        </div>
      </div>

      {/* Row 2: Momentum-scrolling Category Chips */}
      <div className="flex items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category)}
                className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold whitespace-nowrap transition-all sm:text-[13px] ${
                  isActive
                    ? "border-ink bg-ink text-canvas shadow-sm"
                    : "border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
                }`}
              >
                <span>{category}</span>
                <span
                  className={`font-mono text-[10px] ${
                    isActive ? "text-canvas/75" : "text-ink-muted"
                  }`}
                >
                  {categoryCounts[category] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <p className="hidden shrink-0 font-mono text-xs text-ink-muted lg:block">
          {totalResults} {totalResults === 1 ? "pair" : "pairs"}
        </p>
      </div>

      {/* Expandable Size & Price Filters */}
      {filtersOpen && (
        <div
          id="advanced-filters-panel"
          className="grid gap-5 rounded-2xl border border-border-subtle bg-surface p-4 sm:grid-cols-2 sm:p-5"
        >
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider uppercase text-ink-secondary">
                Filter by Size
              </p>
              {selectedSize && (
                <button
                  type="button"
                  onClick={() => onSizeChange(null)}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Clear size
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_SIZES.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSizeChange(active ? null : size)}
                    className={`h-10 min-w-[60px] rounded-xl border px-3 font-mono text-xs font-medium transition-colors ${
                      active
                        ? "border-ink bg-ink text-canvas"
                        : "border-border-subtle bg-canvas text-ink hover:border-border-strong"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider uppercase text-ink-secondary">
                Price Range
              </p>
              {priceRange !== "all" && (
                <button
                  type="button"
                  onClick={() => onPriceRangeChange("all")}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {PRICE_RANGES.map((range) => {
                const active = priceRange === range.value;
                return (
                  <button
                    key={range.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onPriceRangeChange(range.value)}
                    className={`h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-ink bg-ink text-canvas"
                        : "border-border-subtle bg-canvas text-ink hover:border-border-strong"
                    }`}
                  >
                    {range.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Active filter chips row */}
      {(activeFilterCount > 0 || showWishlistOnly) && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Active:
          </span>

          {showWishlistOnly && (
            <button
              type="button"
              onClick={onClearWishlist}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 text-xs font-semibold text-accent transition-colors hover:bg-accent/15"
            >
              <span>Wishlist only</span>
              <CloseIcon className="h-3 w-3" />
            </button>
          )}

          {selectedCategory !== "All" && (
            <button
              type="button"
              onClick={() => onCategoryChange("All")}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-border-strong"
            >
              <span>{selectedCategory}</span>
              <CloseIcon className="h-3 w-3" />
            </button>
          )}

          {selectedSize && (
            <button
              type="button"
              onClick={() => onSizeChange(null)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3 font-mono text-xs font-medium text-ink transition-colors hover:border-border-strong"
            >
              <span>{selectedSize}</span>
              <CloseIcon className="h-3 w-3" />
            </button>
          )}

          {priceRange !== "all" && (
            <button
              type="button"
              onClick={() => onPriceRangeChange("all")}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-border-strong"
            >
              <span>
                {PRICE_RANGES.find((r) => r.value === priceRange)?.label}
              </span>
              <CloseIcon className="h-3 w-3" />
            </button>
          )}

          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-border-strong"
            >
              <span>“{searchQuery.trim()}”</span>
              <CloseIcon className="h-3 w-3" />
            </button>
          )}

          <button
            type="button"
            onClick={onClearAll}
            className="ml-1 text-xs font-semibold text-accent underline underline-offset-4 hover:text-accent-dark"
          >
            Clear all
          </button>
        </div>
      )}
    </section>
  );
}
