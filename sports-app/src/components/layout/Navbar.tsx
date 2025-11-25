"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/live", label: "Live" },
  { href: "/scores", label: "Scores" },
  { href: "/sentiment", label: "Sentiment" },
  { href: "/commentary", label: "Commentary" },
  { href: "/media", label: "Media" },
  { href: "/analysis", label: "Analysis" },
  { href: "/predictions", label: "Predictions" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold text-white">
          Sports Analytics
        </Link>
        <div className="flex gap-4 text-sm font-medium text-zinc-400">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={
                pathname === link.href
                  ? "text-emerald-400"
                  : "hover:text-zinc-200"
              }
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
