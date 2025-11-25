import * as React from "react";

import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "warning" | "outline";
}

const variantStyles: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default:
    "bg-neutral-800 text-neutral-100 border border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.08)]",
  success:
    "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 shadow-[0_0_20px_rgba(16,185,129,0.35)]",
  warning:
    "bg-amber-500/15 text-amber-200 border border-amber-300/50 shadow-[0_0_20px_rgba(251,191,36,0.25)]",
  outline:
    "border border-white/20 text-neutral-200 shadow-[0_0_15px_rgba(255,255,255,0.12)]",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}

