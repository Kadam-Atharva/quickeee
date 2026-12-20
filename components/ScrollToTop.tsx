"use client";

import React, { useEffect, useState } from "react";
import { ChevronDownIcon } from "@/components/Icons";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll back to top"
      className="no-print fixed right-4 bottom-14 z-30 inline-flex h-11 items-center gap-1.5 rounded-full border border-border-subtle bg-ink px-3.5 text-xs font-semibold text-canvas shadow-lg shadow-ink/20 transition-all hover:bg-accent sm:right-6"
    >
      <ChevronDownIcon className="h-4 w-4 rotate-180" />
      <span>Top</span>
    </button>
  );
}
