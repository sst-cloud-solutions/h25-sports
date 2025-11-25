"use client";

import { useEffect, useMemo, useState } from "react";

import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type EventSummary = {
  id: string;
  matchId: string;
  innings: number;
  over: number;
  ball: number;
  timestamp: string;
  tones: string[];
  keywords: string[];
  hasDelivery: boolean;
  hasOutcome: boolean;
  deliveryText: string;
  outcomeText: string;
};

type HistoryEntry = {
  id: string;
  summary: string;
  meta: {
    source: string;
    latencyMs: number;
    model: string;
  };
  event: EventSummary;
  preferences: Record<string, string>;
};

type CommentaryConsoleProps = {
  events: EventSummary[];
};

export function CommentaryConsole({ events }: CommentaryConsoleProps) {
  const [selectedId, setSelectedId] = useState(events[0]?.id ?? "");
  if (!events.length) {
    return (
      <section className="rounded-3xl border border-white/10 bg-[#050505] p-10 text-center text-white/70">
        Commentary feed unavailable. Please add entries to `cricket-data/commentary-feed.json`.
      </section>
    );
  }
  const [hero, setHero] = useState("");
  const [musicDirector, setMusicDirector] = useState("");
  const [politician, setPolitician] = useState("");
  const [vibe, setVibe] = useState("energetic");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedId),
    [events, selectedId]
  );

  useEffect(() => {
    if (!selectedId && events[0]) {
      setSelectedId(events[0].id);
    }
  }, [events, selectedId]);

  const selectedIndex = useMemo(
    () => events.findIndex((event) => event.id === selectedId),
    [events, selectedId]
  );

  async function handleGenerate() {
    if (!selectedEvent) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/commentary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          preferences: {
            favoriteHero: hero || undefined,
            musicDirector: musicDirector || undefined,
            politician: politician || undefined,
            vibe: vibe || undefined,
          },
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Unable to generate commentary.");
      }

      const data = await response.json();

      const entry: HistoryEntry = {
        id: `${data.event.id}-${Date.now()}`,
        summary: data.ai.summary,
        meta: {
          source: data.meta.source,
          latencyMs: data.meta.latencyMs,
          model: data.meta.model,
        },
        event: selectedEvent,
        preferences: {
          hero,
          musicDirector,
          politician,
          vibe,
        },
      };

      setHistory((prev) => [entry, ...prev]);
      if (selectedIndex >= 0 && selectedIndex < events.length - 1) {
        setSelectedId(events[selectedIndex + 1].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="rounded-3xl border border-white/10 bg-[#050505] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">
              Pick a delivery
            </p>
            <h2 className="text-2xl font-semibold text-white">
              Feed events ({events.length})
            </h2>
          </div>
          <span className="text-xs text-white/50">
            {selectedEvent
              ? `Innings ${selectedEvent.innings}, Over ${selectedEvent.over}.${selectedEvent.ball}`
              : "No selection"}
          </span>
        </div>

        <div className="mt-4 grid max-h-[32rem] gap-2 overflow-y-auto rounded-2xl border border-white/10 bg-black/30 p-3 text-sm">
          {events.map((event) => (
            <button
              key={event.id}
              onClick={() => setSelectedId(event.id)}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                selectedId === event.id
                  ? "border-white/50 bg-white/10"
                  : "border-white/10 bg-transparent hover:border-white/30"
              }`}
            >
          <div className="flex-1">
            <p className="text-xs uppercase tracking-[0.2em] text-white/50">
              Inn {event.innings} · Over {event.over}.{event.ball}
            </p>
            <p className="text-white/80">
              {event.deliveryText
                ? truncate(event.deliveryText, 70)
                : "No delivery copy"}
            </p>
            <p className="text-white/60">
              {event.outcomeText
                ? truncate(event.outcomeText, 70)
                : "Outcome pending"}
            </p>
          </div>
              <div className="text-right text-[10px] uppercase tracking-[0.2em] text-white/40">
                {new Date(event.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="rounded-3xl border border-white/10 bg-[#050505] p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Personalize the vibe
          </p>
          <div className="mt-4 grid gap-4">
            <InputField
              label="Favorite comic hero"
              placeholder="e.g. Iron Man"
              value={hero}
              onChange={setHero}
            />
            <InputField
              label="Music director inspiration"
              placeholder="e.g. A.R. Rahman"
              value={musicDirector}
              onChange={setMusicDirector}
            />
            <InputField
              label="Politician's composed tone"
              placeholder="e.g. Dr. Kalam"
              value={politician}
              onChange={setPolitician}
            />
            <InputField
              label="Vibe"
              placeholder="energetic / poetic / analytical"
              value={vibe}
              onChange={setVibe}
            />
          </div>
          {error ? (
            <p className="mt-3 text-sm text-red-400">{error}</p>
          ) : null}
          <Button
            onClick={handleGenerate}
            disabled={!selectedEvent || loading}
            className="mt-4 w-full"
          >
            {loading ? "Generating…" : "Generate commentary"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#050505] p-6">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">
              AI desk
            </p>
            <span className="text-xs text-white/60">
              {history.length} snippet{history.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="mt-4 space-y-4">
            {history.length === 0 ? (
          <p className="text-sm text-white/60">
            Your generated commentary will appear here.
          </p>
            ) : (
              history.map((entry) => (
                <div
                  key={entry.id}
                  className="space-y-2 rounded-2xl border border-white/10 bg-black/30 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40">
                    <span>
                      Inn {entry.event.innings} · Over {entry.event.over}.
                      {entry.event.ball}
                    </span>
                    <Badge variant="outline">
                      {entry.meta.source === "gemini" ? "Gemini" : "Fallback"}
                    </Badge>
                  </div>
                  <p className="text-base text-white">{entry.summary}</p>
              <p className="text-xs text-white/50">
                Delivery: {truncate(entry.event.deliveryText || "n/a", 120)}
              </p>
              <p className="text-xs text-white/50">
                Outcome: {truncate(entry.event.outcomeText || "n/a", 120)}
              </p>
                  <div className="flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.2em] text-white/40">
                    {entry.event.tones.map((tone) => (
                      <span key={tone} className="rounded-full border border-white/10 px-2 py-1">
                        {tone}
                      </span>
                    ))}
                    {entry.event.keywords.map((keyword) => (
                      <span key={keyword} className="rounded-full border border-white/10 px-2 py-1">
                        {keyword}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-white/50">
                    Model: {entry.meta.model} · latency {entry.meta.latencyMs} ms
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function truncate(text: string, length: number) {
  return text.length > length ? `${text.slice(0, length - 3)}…` : text;
}

function InputField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <label className="block text-sm text-white/70">
      <span className="mb-1 block text-xs uppercase tracking-[0.2em] text-white/40">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-white/15 bg-black/30 px-3 py-2 text-white outline-none transition focus:border-white/40"
      />
    </label>
  );
}

