"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HarakatToggleProps {
  showHarakat: boolean;
  onToggle: () => void;
  size?: "sm" | "md";
}

export function HarakatToggle({
  showHarakat,
  onToggle,
  size = "sm",
}: HarakatToggleProps) {
  return (
    <Button
      type="button"
      size={size}
      variant={showHarakat ? "outline" : "secondary"}
      onClick={onToggle}
      title={
        showHarakat
          ? "Latih membaca teks Arab tanpa harakat (gundul)"
          : "Tampilkan kembali harakat lengkap"
      }
    >
      <Sparkles className="h-3.5 w-3.5" />
      <span>{showHarakat ? "Mode Gundul (Tanpa Harakat)" : "Tampilkan Harakat"}</span>
    </Button>
  );
}
