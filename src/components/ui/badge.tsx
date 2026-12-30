import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "accent" | "success" | "warning" | "danger" | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants: Record<NonNullable<BadgeProps["variant"]>, string> = {
    default: "bg-[var(--bg-muted)] text-[var(--text-primary)]",
    accent: "bg-[var(--brand-secondary-soft)] text-[var(--brand-primary)]",
    success: "bg-emerald-500/15 text-[var(--success)]",
    warning: "bg-amber-500/15 text-[var(--warning)]",
    danger: "bg-red-500/15 text-[var(--danger)]",
    outline: "border border-[var(--border-subtle)] text-[var(--text-secondary)]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
