import * as React from "react";
import { cn, stripArabicHarakat } from "@/lib/utils";

interface ArabicTextProps extends React.HTMLAttributes<HTMLElement> {
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3";
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  showHarakat?: boolean;
}

function transformChildren(node: React.ReactNode, showHarakat: boolean): React.ReactNode {
  if (showHarakat) return node;
  if (typeof node === "string") {
    return stripArabicHarakat(node);
  }
  if (Array.isArray(node)) {
    return node.map((child) => transformChildren(child, showHarakat));
  }
  return node;
}

export function ArabicText({
  as: Component = "span",
  size = "md",
  showHarakat = true,
  className,
  children,
  ...props
}: ArabicTextProps) {
  const sizes: Record<NonNullable<ArabicTextProps["size"]>, string> = {
    sm: "text-lg leading-[1.9]",
    md: "text-2xl leading-[2.0]",
    lg: "text-3xl leading-[2.1]",
    xl: "text-4xl leading-[2.2]",
    "2xl": "text-5xl leading-[2.2]",
  };

  return (
    <Component
      dir="rtl"
      lang="ar"
      className={cn("arabic-text font-medium tracking-normal", sizes[size], className)}
      {...props}
    >
      {transformChildren(children, showHarakat)}
    </Component>
  );
}
