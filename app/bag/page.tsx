"use client";

import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { FlowProgress } from "@/components/FlowProgress";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS_BY_ID } from "@/data/products";
import { formatINR } from "@/lib/format";
import { ArrowRightIcon, BagIcon } from "@/components/Icons";

export default function BagPlaceholderPage() {
  const { cartItems, pricing, isHydrated } = useStore();

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <FlowProgress activeStep={2} />
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Screen 02 / 05 · Preview
          </span>
        </div>

        <div className="rounded-3xl border border-border-subtle bg-surface p-6 text-center sm:p-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-stage text-ink">
            <BagIcon className="h-6 w-6 text-accent" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Screen 2 (Bag) comes next
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Your bag state is already live and persisted in localStorage!{" "}
            {isHydrated && pricing.itemCount > 0 ? (
              <span>
                You currently have{" "}
                <strong className="font-mono text-ink">
                  {pricing.itemCount} {pricing.itemCount === 1 ? "item" : "items"}
                </strong>{" "}
                worth{" "}
                <strong className="font-mono text-ink">
                  {formatINR(pricing.amountPayable)}
                </strong>{" "}
                saved in your bag.
              </span>
            ) : (
              <span>Add a pair on Screen 1 to test live persistence.</span>
            )}
          </p>

          {isHydrated && cartItems.length > 0 && (
            <ul className="mx-auto mt-6 max-w-md divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-canvas px-4 text-left">
              {cartItems.map((item) => {
                const product = PRODUCTS_BY_ID.get(item.productId);
                if (!product) return null;
                const color =
                  product.colorways.find((c) => c.id === item.colorwayId) ??
                  product.colorways[0];
                return (
                  <li key={item.key} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{product.name}</p>
                      <p className="text-ink-muted">
                        {color.name} · {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono font-semibold text-ink">
                      {formatINR(product.price * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <Link
            href="/"
            className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-canvas transition-colors hover:bg-accent"
          >
            <span>Back to Screen 1 (Listing)</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </>
  );
}
