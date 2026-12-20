import React from "react";
import { HeartIcon, SearchIcon } from "@/components/Icons";

interface EmptyStateProps {
  mode: "search" | "wishlist";
  query?: string;
  onReset: () => void;
}

export function EmptyState({ mode, query, onReset }: EmptyStateProps) {
  const isWishlist = mode === "wishlist";

  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center sm:px-10">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-stage text-ink">
        {isWishlist ? (
          <HeartIcon className="h-6 w-6 text-accent" />
        ) : (
          <SearchIcon className="h-6 w-6 text-ink" />
        )}
      </div>

      <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
        {isWishlist ? "Your wishlist is empty" : "No drops match that search"}
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
        {isWishlist
          ? "Tap the heart on any sneaker to save it here for quick access when you're ready to cop."
          : query
            ? `We couldn't find anything for "${query}". Try a broader term or reset your active filters.`
            : "Your selected category, size, and price filters didn't return any pairs."}
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-canvas transition-colors hover:bg-accent"
      >
        {isWishlist ? "Browse all drops" : "Reset all filters"}
      </button>
    </div>
  );
}
