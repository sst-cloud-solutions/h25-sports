import Link from "next/link";
import { ArrowRight, Radio, Activity, Trophy } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import mockGameData from "@/cricket-data/mock_game_data.json";

type MockMatch = (typeof mockGameData)[number];

const navLinks = [
  { label: "Match Stats API", href: "/match-stats" },
  { label: "Mock Scores API", href: "/mock-scores" },
  { label: "AI Commentary", href: "/commentary" },
];

const featuredCricket = (mockGameData as MockMatch[]).find(
  (match) => match.sport === "cricket" && match.status === "live"
);
const featuredSoccer = (mockGameData as MockMatch[]).find(
  (match) => match.sport === "soccer"
);
const chaseHighlight = (mockGameData as MockMatch[]).find(
  (match) => match.status === "tied" || match.status === "drawn"
);

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050505] text-neutral-100">
      <div className="absolute inset-0 border-t border-white/5 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),transparent_55%)] opacity-70" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 pb-12 pt-8 sm:px-10 lg:px-12">
        <Navigation />
        <main className="flex flex-1 flex-col items-center justify-center gap-12 py-16">
          <Hero />
        </main>
      </div>
    </div>
  );
}

function Navigation() {
  return (
    <header className="sticky top-6 z-10 mb-10 rounded-3xl border border-white/10 bg-black/30 px-4 py-3 backdrop-blur-lg sm:px-6">
      <nav className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral-900 text-lg font-bold text-white">
            CC
            <span className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-emerald-400/40 to-cyan-500/20 blur-xl" />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-white/50">
              COOL CRICKET PLATFORM
            </p>
            <p className="text-base font-semibold text-white">
              Sport Data Surface
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-white/70">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-white/10 px-4 py-2 transition hover:border-emerald-400/50 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="w-full rounded-[40px] border border-white/10 bg-[#0a0a0a] px-6 py-12 shadow-[0_35px_120px_rgba(0,0,0,0.9)] sm:px-10 lg:px-16">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-center">
        <div className="flex-1 space-y-6 text-center lg:text-left">
          <Badge variant="success" className="mx-auto w-fit lg:mx-0">
            Live feeds online · Zero lag
          </Badge>
          <div className="space-y-4">
            <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              A sport data platform built for{" "}
              <span className="text-emerald-300">speed and clarity</span>.
            </h1>
            <p className="text-lg text-white/70 sm:text-xl">
              Deliver live scores, player pulses, and match verdicts without the
              bloat. We focus on the data pipes so you can obsess over the fan
              experience.
            </p>
          </div>
          <div className="flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
            <Link
              href="/api/mock_scores?sport=cricket&status=live"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "group text-base shadow-[0_0_30px_rgba(16,185,129,0.35)]"
              )}
            >
              Enter into the Field
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="flex items-center justify-center gap-4 text-sm text-white/60 lg:justify-start">
            <HeroMetric
              icon={<Activity className="h-4 w-4 text-emerald-300" />}
              label="120ms delivery"
            />
            <HeroMetric
              icon={<Radio className="h-4 w-4 text-cyan-300" />}
              label="Dual-sport mocks"
            />
          </div>
        </div>
        <HeroVisualization />
      </div>
    </section>
  );
}

function HeroMetric({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-2 text-xs uppercase tracking-[0.2em] text-white/60">
      {icon}
      {label}
    </span>
  );
}

function HeroVisualization() {
  return (
    <div className="relative flex flex-1 flex-col gap-5 rounded-[32px] border border-white/10 bg-black/40 p-6">
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-white/40">
        <span>Live telemetry</span>
        <span>from mock feeds</span>
      </div>
      <div className="space-y-4">
        <ScoreCard
          title="Cricket · T20 Pulse"
          main={featuredCricket ? featuredCricket.teams.home.score : "—"}
          sub={
            featuredCricket
              ? `${featuredCricket.teams.home.short_name} vs ${featuredCricket.teams.away.short_name} · ${featuredCricket.status_detail}`
              : "Heat vs Thunder"
          }
          accent="emerald"
          icon={<Activity className="h-5 w-5 text-emerald-300" />}
        />
        <ScoreCard
          title="Soccer · MLS Knockout"
          main={
            featuredSoccer
              ? `${featuredSoccer.teams.home.short_name} ${featuredSoccer.teams.home.score} — ${featuredSoccer.teams.away.score} ${featuredSoccer.teams.away.short_name}`
              : "—"
          }
          sub={featuredSoccer?.status_detail ?? "90+5' · Extra time pending"}
          accent="cyan"
          icon={<Radio className="h-5 w-5 text-cyan-300" />}
        />
        <ScoreCard
          title="Projected Outcome"
          main={
            chaseHighlight
              ? chaseHighlight.status_detail ?? chaseHighlight.status
              : "Live pulse"
          }
          sub="Match verdict snapshot"
          accent="amber"
          icon={<Trophy className="h-5 w-5 text-amber-300" />}
        />
      </div>
      <div className="rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-white/70">
        <p className="font-medium text-white">Micro-interactions</p>
        <p>
          Hover and focus states mirror live widgets so you can preview motion
          and lighting before shipping.
        </p>
      </div>
    </div>
  );
}

function ScoreCard({
  title,
  main,
  sub,
  accent,
  icon,
}: {
  title: string;
  main: string;
  sub: string;
  accent: "emerald" | "cyan" | "amber";
  icon: React.ReactNode;
}) {
  const accentBorder = {
    emerald: "border-emerald-400/50",
    cyan: "border-cyan-400/50",
    amber: "border-amber-400/50",
  }[accent];
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-2xl border bg-[#060606] p-4 transition hover:-translate-y-1",
        accentBorder
      )}
    >
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-white/40">
          {title}
        </p>
        <p className="text-2xl font-semibold text-white">{main}</p>
        <p className="text-sm text-white/60">{sub}</p>
      </div>
      <div className="rounded-full border border-white/10 bg-black/60 p-3">
        {icon}
      </div>
    </div>
  );
}
