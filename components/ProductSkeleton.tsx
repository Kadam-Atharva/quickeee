import React from "react";

export function ProductSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface"
    >
      <div className="skeleton-shimmer aspect-[3/4] w-full" />
      <div className="flex flex-1 flex-col gap-2.5 p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="skeleton-shimmer h-3 w-14 rounded-full" />
          <div className="skeleton-shimmer h-3 w-10 rounded-full" />
        </div>
        <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
        <div className="flex items-center gap-1.5 pt-0.5">
          <div className="skeleton-shimmer h-3.5 w-3.5 rounded-full" />
          <div className="skeleton-shimmer h-3.5 w-3.5 rounded-full" />
          <div className="skeleton-shimmer h-3 w-16 rounded-full" />
        </div>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <div className="skeleton-shimmer h-5 w-16 rounded-md" />
          <div className="skeleton-shimmer h-3.5 w-12 rounded-md" />
          <div className="skeleton-shimmer h-4 w-14 rounded-full" />
        </div>
        <div className="skeleton-shimmer mt-1 h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}
