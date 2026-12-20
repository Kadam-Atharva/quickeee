import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { ArrowRightIcon, BagIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center focus:outline-none sm:px-6"
      >
        <span className="rounded-full border border-border-subtle bg-surface px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
          Error 404
        </span>

        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          This drop sold out{" "}
          <span className="text-accent">or moved.</span>
        </h1>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
          We couldn&apos;t find the page you&apos;re looking for. Jump back to the
          STRIDE. catalog or check what&apos;s waiting in your bag.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-canvas transition-colors hover:bg-accent"
          >
            <span>Back to drops</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>

          <Link
            href="/bag"
            className="inline-flex h-12 items-center gap-2 rounded-full border border-border-subtle bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:border-ink"
          >
            <BagIcon className="h-4 w-4" />
            <span>Open bag</span>
          </Link>
        </div>
      </main>
    </>
  );
}
