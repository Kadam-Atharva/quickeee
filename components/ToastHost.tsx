"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { CheckIcon, CloseIcon } from "@/components/Icons";
import type { ToastMessage } from "@/types/store";

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}) {
  const startXRef = useRef<number | null>(null);
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    startXRef.current = e.clientX;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    setOffsetX(e.clientX - startXRef.current);
  };

  const handlePointerUp = () => {
    if (Math.abs(offsetX) > 72) {
      onDismiss(toast.id);
    } else {
      setOffsetX(0);
    }
    startXRef.current = null;
    setIsDragging(false);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        transform: `translateX(${offsetX}px)`,
        opacity: Math.max(0.25, 1 - Math.abs(offsetX) / 140),
        transition: !isDragging ? "transform 220ms ease, opacity 220ms ease" : "none",
      }}
      className="pointer-events-auto flex w-full max-w-sm touch-pan-y items-start gap-3 rounded-2xl border border-border-subtle bg-ink px-4 py-3 text-canvas shadow-xl shadow-ink/20"
    >
      {toast.tone === "success" && (
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-savings text-white">
          <CheckIcon className="h-3.5 w-3.5" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug">{toast.message}</p>
        {toast.description && (
          <p className="mt-0.5 truncate text-xs text-canvas/75">{toast.description}</p>
        )}
        {toast.actionLabel && toast.actionHref && (
          <Link
            href={toast.actionHref}
            onClick={() => onDismiss(toast.id)}
            className="mt-2 inline-flex text-xs font-semibold text-accent underline underline-offset-4 hover:text-white"
          >
            {toast.actionLabel}
          </Link>
        )}
        {toast.actionLabel && !toast.actionHref && toast.onAction && (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss(toast.id);
            }}
            className="mt-2 inline-flex text-xs font-semibold text-accent underline underline-offset-4 hover:text-white"
          >
            {toast.actionLabel}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-canvas/65 transition-colors hover:bg-white/10 hover:text-white"
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastHost() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-14 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
