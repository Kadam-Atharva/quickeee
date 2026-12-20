import React from "react";
import Link from "next/link";

const STEPS = [
  { num: "01", label: "Listing", href: "/" },
  { num: "02", label: "Bag", href: "/bag" },
  { num: "03", label: "Coupons", href: "/coupons" },
  { num: "04", label: "Checkout", href: "/checkout" },
  { num: "05", label: "Success", href: "/success" },
] as const;

interface FlowProgressProps {
  activeStep: 1 | 2 | 3 | 4 | 5;
}

export function FlowProgress({ activeStep }: FlowProgressProps) {
  return (
    <nav
      aria-label="Shopping flow progress"
      className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-1"
    >
      {STEPS.map((step, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === activeStep;
        const isCompleted = stepNumber < activeStep;
        const isClickable = stepNumber <= 2;

        const pillClasses = isActive
          ? "bg-ink text-canvas border-ink"
          : isCompleted
            ? "bg-savings-soft text-savings border-savings/25"
            : "bg-transparent text-ink-muted border-border-subtle";

        const content = (
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${pillClasses}`}
            aria-current={isActive ? "step" : undefined}
          >
            <span className="font-mono text-[10px] opacity-80">{step.num}</span>
            <span>{step.label}</span>
          </span>
        );

        return (
          <React.Fragment key={step.num}>
            {isClickable ? (
              <Link href={step.href} className="shrink-0 rounded-full">
                {content}
              </Link>
            ) : (
              <span className="shrink-0 cursor-default opacity-75" title="Coming in next screen step">
                {content}
              </span>
            )}
            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className="h-px w-3 shrink-0 bg-border-strong sm:w-4"
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
