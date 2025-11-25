import Link from "next/link";

import { getCommentaryPairs } from "@/lib/commentary";
import { Badge } from "@/components/ui/badge";

import { CommentaryConsole } from "./commentary_console";

export default function CommentaryPage() {
  const events = getCommentaryPairs(60).map((pair) => ({
    id: pair.id,
    matchId: pair.matchId,
    innings: pair.innings,
    over: pair.over,
    ball: pair.ball,
    timestamp: pair.timestamp,
    tones: pair.tones,
    keywords: pair.keywords.slice(0, 6),
    hasDelivery: Boolean(pair.delivery),
    hasOutcome: Boolean(pair.outcome),
    deliveryText: pair.deliveryText ?? "",
    outcomeText: pair.outcomeText ?? "",
  }));

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 text-white sm:px-10 lg:px-12">
      <header className="rounded-3xl border border-white/10 bg-[#070707] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="outline">AI Commentary Lab</Badge>
            <h1 className="mt-3 text-3xl font-semibold">Context-aware ball-by-ball</h1>
            <p className="text-sm text-white/70">
              Feed the raw delivery metadata and let Gemini craft a voice tailored to each fan.
            </p>
          </div>
          <Link
            href="/"
            className="text-sm uppercase tracking-[0.2em] text-white/50 hover:text-white"
          >
            ← Back home
          </Link>
        </div>
      </header>

      <CommentaryConsole events={events} />
    </main>
  );
}

