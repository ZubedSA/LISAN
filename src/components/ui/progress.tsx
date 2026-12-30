import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
}

export function Progress({ value, max = 100, className, barClassName }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full bg-[var(--brand-primary)] transition-all duration-300",
          barClassName
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
