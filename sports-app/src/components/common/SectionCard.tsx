import { ReactNode } from "react";

interface SectionCardProps {
  title?: string;
  children: ReactNode;
}

export function SectionCard({ title, children }: SectionCardProps) {
  return (
    <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4 shadow-xl">
      {title ? (
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          {title}
        </h2>
      ) : null}
      {children}
    </section>
  );
}
