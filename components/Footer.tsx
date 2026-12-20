import React from "react";

export function Footer() {
  return (
    <footer
      aria-label="Site footer"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-ink/95 text-canvas backdrop-blur-md"
    >
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-center px-4 text-xs tracking-wide sm:text-[13px]">
        <p className="flex items-center gap-1.5 font-medium">
          <span>Made with</span>
          <span
            aria-label="love"
            role="img"
            className="inline-block text-[14px] leading-none text-accent"
          >
            ❤
          </span>
          <span>by Atharva Kadam</span>
        </p>
      </div>
    </footer>
  );
}
