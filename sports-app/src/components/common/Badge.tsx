import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "live" | "draw";
}

export function Badge({ children, variant = "default" }: BadgeProps) {
  const base = "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium";
  const styles: Record<typeof variant, string> = {
    default: "bg-zinc-800 text-zinc-200",
    live: "bg-emerald-500/20 text-emerald-400",
    draw: "bg-amber-500/20 text-amber-300",
  } as const;

  return <span className={`${base} ${styles[variant]}`}>{children}</span>;
}
