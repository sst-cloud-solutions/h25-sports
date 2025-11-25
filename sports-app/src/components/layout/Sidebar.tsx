"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/live", label: "Live" },
  { href: "/scores", label: "Scores" },
  { href: "/sentiment", label: "Sentiment" },
  { href: "/commentary", label: "Commentary" },
  { href: "/media", label: "Media" },
  { href: "/analysis", label: "Analysis" },
  { href: "/predictions", label: "Predictions" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 flex-col border-r border-white/10 bg-zinc-950/80 p-4 text-sm text-zinc-400 md:flex">
      <div className="mb-4 text-xs font-semibold uppercase tracking-wide text-zinc-500">
        Dashboard
      </div>
      <nav className="space-y-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={
              pathname === link.href
                ? "flex items-center justify-between rounded-lg bg-emerald-500/10 px-2 py-1.5 text-emerald-400"
                : "block rounded-lg px-2 py-1.5 hover:bg-zinc-900 hover:text-zinc-100"
            }
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
