import { getBaseUrl } from "@/lib/server-config";
import { Badge } from "@/components/ui/badge";

type MockScoresResponse = {
  matches: Array<{
    matchId: string;
    sport: string;
    competition: string;
    stage: string;
    startTime: string;
    venue: string;
    status: "live" | "finished" | "drawn" | "scheduled" | "tied";
    statusDetail?: string;
    statusIndicator: { label: string; color: string; emphasis?: "normal" | "high" };
    teams: {
      home: { name: string; short_name: string; score: string };
      away: { name: string; short_name: string; score: string };
    };
    scoreboard: {
      summary: string;
      wickets?: { home: number | null; away: number | null };
      overs?: { home: number | null; away: number | null };
    };
    liveDetails?: {
      minutes_played?: number;
      overs_completed?: number;
      extra_info?: string;
    } | null;
    result?: {
      outcome: string | null;
      margin?: string;
      player_of_match?: string;
    } | null;
    visualCue: { type: string; accent: string };
    lastUpdated: string;
  }>;
  summary: { returned: number };
};

async function getMockScores(): Promise<MockScoresResponse> {
  const base = getBaseUrl();
  const res = await fetch(`${base}/api/mock_scores`, {
    next: { revalidate: 30 },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to load mock scores");
  }

  return res.json();
}

export default async function MockScoresPage() {
  const data = await getMockScores();
  const matches = data.matches;

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 text-white sm:px-10 lg:px-12">
      <section className="rounded-3xl border border-white/10 bg-[#070707] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="outline">Multi-sport</Badge>
            <h1 className="mt-3 text-3xl font-semibold">Mock scoreboard desk</h1>
            <p className="text-sm text-white/70">
              A quick scan of cricket and soccer fixtures projected from the mock data feed.
            </p>
          </div>
          <div className="text-sm text-white/60">
            {matches.length} matches · Updated live
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {matches.map((match) => (
          <article
            key={match.matchId}
            className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#050505] p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                  {match.competition} · {match.stage}
                </p>
                <h2 className="text-2xl font-semibold text-white">
                  {match.teams.home.short_name} vs {match.teams.away.short_name}
                </h2>
              </div>
              <StatusPill indicator={match.statusIndicator} />
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <div className="flex items-center justify-between text-lg font-semibold">
                <span>{match.teams.home.score}</span>
                <span className="text-sm text-white/50">{match.scoreboard.summary}</span>
                <span>{match.teams.away.score}</span>
              </div>
              {match.scoreboard.wickets && (
                <div className="mt-2 flex items-center justify-between text-xs text-white/50">
                  <span>
                    W {match.scoreboard.wickets.home ?? "—"} / O{" "}
                    {match.scoreboard.overs?.home ?? "—"}
                  </span>
                  <span>
                    W {match.scoreboard.wickets.away ?? "—"} / O{" "}
                    {match.scoreboard.overs?.away ?? "—"}
                  </span>
                </div>
              )}
            </div>

            <div className="text-sm text-white/70">
              <p>{match.statusDetail ?? "Status updating"}</p>
              <p className="text-xs text-white/40">
                {new Date(match.startTime).toLocaleString()} · {match.venue}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-white/60">
              {match.liveDetails?.extra_info && (
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {match.liveDetails.extra_info}
                </span>
              )}
              {match.liveDetails?.minutes_played && (
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {match.liveDetails.minutes_played}' played
                </span>
              )}
              {match.liveDetails?.overs_completed && (
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {match.liveDetails.overs_completed} overs logged
                </span>
              )}
            </div>

            {match.result?.player_of_match && (
              <div className="rounded-2xl border border-white/10 bg-black/40 p-3 text-xs text-white/70">
                Player of match: {match.result.player_of_match}
              </div>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}

function StatusPill({
  indicator,
}: {
  indicator: { label: string; color: string; emphasis?: "normal" | "high" };
}) {
  const isAlert = indicator.label === "Live" || indicator.label === "Draw" || indicator.label === "Tied";

  return (
    <span
      className="rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.2em]"
      style={{
        color: isAlert ? "#0f0f0f" : "#f5f5f5",
        backgroundColor: indicator.color,
      }}
    >
      {indicator.label}
    </span>
  );
}

