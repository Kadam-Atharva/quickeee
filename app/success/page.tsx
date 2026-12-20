import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { FlowProgress } from "@/components/FlowProgress";
import { ArrowRightIcon, CheckIcon } from "@/components/Icons";

export default function SuccessPlaceholderPage() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <FlowProgress activeStep={5} />
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Screen 05 / 05 · Next
          </span>
        </div>

        <div className="rounded-3xl border border-border-subtle bg-surface p-8 text-center sm:p-12">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-savings-soft text-savings">
            <CheckIcon className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Order recorded! Screen 5 (Success) comes next
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Your mocked order receipt is already persisted in store state. We&apos;ll build the animated confirmation, receipt download/share, and cart-clearing Continue shopping flow next.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-canvas transition-colors hover:bg-accent"
          >
            <span>Back to Listing</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </>
  );
}
