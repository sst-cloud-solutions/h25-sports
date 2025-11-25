import { ArrowUpRight, MapPin, Clock5 } from "lucide-react";

import rawMatchFeed from "@/cricket-data/match-statistics-feed.json";
import rawMatchMetadata from "@/cricket-data/match-metadata.json";
import { getBaseUrl } from "@/lib/server-config";
import { Badge } from "@/components/ui/badge";

type MatchStatsResponse = {
  match: {
    id?: string;
    series?: string;
    format?: string;
    date?: string;
    venue?: string;
    city?: string;
    teams?: { home?: string; away?: string };
  } | null;
  scoreboard: {
    innings: Array<{
      number?: number;
      battingTeam?: string;
      runs?: number;
      wickets?: number;
      overs?: number;
      target?: number;
    }>;
    live: {
      battingTeam: string | null;
      bowlingTeam: string | null;
      runs: number | null;
      wickets: number | null;
      overs: number | null;
      runRate: number | null;
      requiredRunRate: number | null;
      target: number | null;
      winProbability?: { england?: number; australia?: number };
    };
    runRateTrend?: string | null;
  };
  players: {
    batting: Array<{
      playerId: string;
      name: string;
      team?: string;
      runs: number;
      balls: number;
      strikeRate: number | null;
      fours: number;
      sixes: number;
      out: boolean;
    }>;
    bowling: Array<{
      playerId: string;
      name: string;
      team?: string;
      overs: number;
      maidens: number;
      runs: number;
      wickets: number;
      economy: number | null;
      dots: number;
    }>;
    partnership: { runs?: number; balls?: number } | null;
  };
  timeline: Array<{
    id: string;
    source: "match_statistics" | "commentary";
    type: string;
    summary: string;
    timestamp: string;
    innings: number | null;
    over: number | null;
    ball: number | null;
  }>;
  matchStatus: {
    status: string;
    note: string | null;
    phase: string | null;
    momentum: string | null;
    pressureIndex: number | null;
    winProbability: { england?: number; australia?: number } | null;
    projectedWinner: string | null;
    projectedMargin: string | null;
    lastUpdated: string;
  };
  sources?: {
    feedsAvailable?: string[];
    health?: Record<string, string>;
  };
};

type RawMatchEvent = (typeof rawMatchFeed)[number];
type RawMatchMetadata = typeof rawMatchMetadata;

async function getMatchStats(): Promise<MatchStatsResponse> {
  const base = getBaseUrl();
  const res = await fetch(`${base}/api/match_stat`, {
    next: { revalidate: 30 },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to load match stats");
  }

  return res.json();
}

export default async function MatchStatsPage() {
  const data = await getMatchStats();
  const playerDirectory = buildPlayerDirectory(rawMatchMetadata);
  const feedInsights = buildFeedInsights(
    rawMatchFeed as RawMatchEvent[],
    playerDirectory
  );
  const liveDisplay = mergeLiveSnapshots(data.scoreboard.live, feedInsights);
  const battingLeaders = data.players.batting.slice(0, 3);
  const bowlingLeaders = data.players.bowling.slice(0, 3);
  const timeline = data.timeline.slice(-8).reverse();

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 text-white sm:px-10 lg:px-12">
      <header className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#070707] p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Badge variant="outline" className="mb-2">
            {data.match?.series} · {data.match?.format}
          </Badge>
          <h1 className="text-3xl font-semibold">
            {data.match?.teams?.home} vs {data.match?.teams?.away}
          </h1>
          <p className="mt-2 text-sm text-white/70">
            {data.match?.date} · {data.match?.venue}
          </p>
        </div>
        <div className="flex gap-3 text-sm text-white/70">
          <InfoPill icon={<MapPin className="h-4 w-4" />} label={data.match?.city ?? "—"} />
          <InfoPill icon={<Clock5 className="h-4 w-4" />} label={`Updated ${formatRelative(data.matchStatus.lastUpdated)}`} />
        </div>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <Card title="Live Score">
          <LiveScoreboard
            live={liveDisplay}
            runRateTrend={data.scoreboard.runRateTrend}
            partnership={data.players.partnership}
            innings={data.scoreboard.innings}
            inningsSnapshots={feedInsights.inningsSnapshots}
          />
        </Card>

        <Card title="Run Comparison">
          <RunComparisonGraph series={feedInsights.series} />
        </Card>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card title="Batting">
          <StatTable
            headers={["Player", "R", "B", "SR"]}
            rows={battingLeaders.map((player) => [
              player.name,
              player.runs.toString(),
              player.balls.toString(),
              player.strikeRate?.toFixed(1) ?? "—",
            ])}
          />
        </Card>
        <Card title="Bowling">
          <StatTable
            headers={["Bowler", "O", "R", "W", "Eco"]}
            rows={bowlingLeaders.map((player) => [
              player.name,
              player.overs.toFixed(1),
              player.runs.toString(),
              player.wickets.toString(),
              player.economy?.toFixed(1) ?? "—",
            ])}
          />
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card title="Match Pulse" className="lg:col-span-1">
          <PulseSummary status={data.matchStatus} />
        </Card>
        <Card title="Timeline" className="lg:col-span-2">
          <ul className="space-y-4">
            {timeline.map((event) => (
              <li
                key={event.id}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/30 p-3"
              >
                <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                  {event.source === "commentary" ? "COM" : "STAT"}
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{event.summary}</p>
                  <p className="text-xs text-white/50">
                    {formatOverBall(event.over, event.ball)}
                    {event.timestamp
                      ? ` · ${new Date(event.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}`
                      : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {feedInsights.highlights ? (
        <section>
          <Card title="Innings One Highlights">
            <InningsHighlights data={feedInsights.highlights} />
          </Card>
        </section>
      ) : null}
    </main>
  );
}

function Card({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-3xl border border-white/10 bg-[#060606] p-6 ${className}`}>
      <div className="mb-4 flex items-center justify-between text-sm uppercase tracking-[0.2em] text-white/40">
        <span>{title}</span>
        <ArrowUpRight className="h-4 w-4 text-white/30" />
      </div>
      {children}
    </div>
  );
}

function LiveScoreboard({
  live,
  runRateTrend,
  partnership,
  innings,
  inningsSnapshots,
}: {
  live: ReturnType<typeof mergeLiveSnapshots>;
  runRateTrend: string | null | undefined;
  partnership: MatchStatsResponse["players"]["partnership"];
  innings: MatchStatsResponse["scoreboard"]["innings"];
  inningsSnapshots: FeedInsights["inningsSnapshots"];
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-end gap-4">
        <div>
          <p className="text-sm text-white/60">{live.battingTeam ?? "—"}</p>
          <p className="text-4xl font-semibold">
            {formatScore(live.runs, live.wickets)}
          </p>
          <p className="text-sm text-white/60">
            {typeof live.overs === "number" ? `${live.overs.toFixed(1)} ov` : "—"}
          </p>
        </div>
        <div className="text-sm text-white/60">
          {typeof live.target === "number" ? <p>Target {live.target}</p> : null}
          {typeof live.requiredRunRate === "number" ? (
            <p>Req RR {live.requiredRunRate.toFixed(2)}</p>
          ) : null}
          {live.runRate ? <p>Run rate {live.runRate.toFixed(2)}</p> : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-white/60">
        {runRateTrend ? <InfoPill label={`Trend ${runRateTrend}`} /> : null}
        {partnership ? (
          <InfoPill
            label={`Partnership ${partnership.runs}/${partnership.balls}`}
          />
        ) : null}
        {live.infoSource ? <InfoPill label={`Source · ${live.infoSource}`} /> : null}
      </div>

      <div className="divide-y divide-white/10 rounded-2xl border border-white/10">
        {innings.map((inning) => {
          const snapshot =
            inningsSnapshots[inning.number ?? 0] ?? ({} as LiveSnapshot);
          const runs =
            snapshot.runs ?? inning.runs ?? (inning.target ?? undefined);
          return (
            <div
              key={inning.number}
              className="flex items-center justify-between px-4 py-3 text-sm text-white/80"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                  {inning.battingTeam ?? `Innings ${inning.number}`}
                </p>
                <p className="text-lg font-semibold text-white">
                  {formatScore(runs, snapshot.wickets ?? inning.wickets)}
                </p>
              </div>
              <div className="text-right text-xs text-white/50">
                {typeof (snapshot.overs ?? inning.overs) === "number" ? (
                  <p>{(snapshot.overs ?? inning.overs)?.toFixed(1)} ov</p>
                ) : null}
                {typeof inning.target === "number" ? (
                  <p>Target {inning.target}</p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RunComparisonGraph({
  series,
}: {
  series: FeedInsights["series"];
}) {
  const seriesEntries = Object.values(series).filter(
    (entry) => entry.points.length
  );

  if (!seriesEntries.length) {
    return <p className="text-sm text-white/60">No innings data available.</p>;
  }

  const maxRuns =
    Math.max(
      ...seriesEntries.flatMap((entry) =>
        entry.points.map((point) => point.runs)
      )
    ) || 1;
  const maxOver =
    Math.max(
      ...seriesEntries.flatMap((entry) =>
        entry.points.map((point) => point.over)
      )
    ) || 1;
  const width = 340;
  const height = 160;
  const colors = ["#f5f5f5", "#9ca3af", "#d4d4d4"];

  return (
    <div className="space-y-3">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} role="img">
        {seriesEntries.map((entry, seriesIdx) => {
          const points = entry.points.map((point) => ({
            x: (point.over / maxOver) * width,
            y: height - (point.runs / maxRuns) * height,
          }));
          return (
            <g key={entry.label}>
              <polyline
                fill="none"
                stroke={colors[seriesIdx % colors.length]}
                strokeWidth="2"
                strokeLinecap="round"
                points={points.map((point) => `${point.x},${point.y}`).join(" ")}
              />
              {points.map((point, idx) => (
                <circle
                  key={`${entry.label}-${idx}`}
                  cx={point.x}
                  cy={point.y}
                  r="3"
                  fill={colors[seriesIdx % colors.length]}
                />
              ))}
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap gap-4 text-sm text-white/70">
        {seriesEntries.map((entry, idx) => (
          <div key={entry.label} className="flex items-center gap-2">
            <span
              className="inline-block h-2 w-8 rounded-full"
              style={{ backgroundColor: colors[idx % colors.length] }}
            />
            <div>
              <p className="font-medium">{entry.label}</p>
              <p className="text-xs text-white/50">
                {entry.points.at(-1)?.runs ?? 0} runs
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-white/50">
          <tr>
            {headers.map((header) => (
              <th key={header} className="pb-3 text-xs font-medium uppercase tracking-[0.2em]">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((row, idx) => (
            <tr key={idx}>
              {row.map((cell, cellIdx) => (
                <td key={cellIdx} className="py-2 text-white/80">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PulseSummary({
  status,
}: {
  status: MatchStatsResponse["matchStatus"];
}) {
  return (
    <div className="space-y-4 text-sm text-white/70">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-white/50">Status</p>
        <p className="text-2xl font-semibold text-white">{status.status}</p>
        <p>{status.note}</p>
      </div>
      <div className="grid gap-2 text-sm">
        <PulseRow label="Phase" value={status.phase ?? "—"} />
        <PulseRow label="Momentum" value={status.momentum ?? "—"} />
        {typeof status.pressureIndex === "number" ? (
          <PulseRow label="Pressure" value={status.pressureIndex.toFixed(2)} />
        ) : null}
        {status.winProbability ? (
          <PulseRow
            label="Win odds"
            value={`ENG ${(status.winProbability.england ?? 0) * 100}% · AUS ${
              (status.winProbability.australia ?? 0) * 100
            }%`}
          />
        ) : null}
        {status.projectedWinner ? (
          <PulseRow
            label="Projected"
            value={`${status.projectedWinner} · ${
              status.projectedMargin ?? "edge"
            }`}
          />
        ) : null}
      </div>
    </div>
  );
}

function PulseRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-3 py-2">
      <span className="text-xs uppercase tracking-[0.2em] text-white/40">
        {label}
      </span>
      <span className="text-white">{value}</span>
    </div>
  );
}

function InfoPill({
  label,
  icon,
}: {
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs text-white/70">
      {icon}
      {label}
    </span>
  );
}

function formatRelative(timestamp: string) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.max(Math.round(diff / 60000), 0);
  if (minutes < 1) return "moments ago";
  if (minutes === 1) return "1 min ago";
  if (minutes < 60) return `${minutes} mins ago`;
  const hours = Math.round(minutes / 60);
  return `${hours}h ago`;
}

function formatScore(runs?: number | null, wickets?: number | null) {
  if (runs == null) return "—";
  return `${runs}${typeof wickets === "number" ? `/${wickets}` : ""}`;
}

function formatOverBall(over: number | null, ball: number | null) {
  if (typeof over !== "number") return "—";
  if (typeof ball !== "number") return `Over ${over}`;
  return `Over ${over}.${ball}`;
}

type SeriesPoint = { over: number; runs: number };
type FeedSeries = { label: string; points: SeriesPoint[] };
type LiveSnapshot = {
  battingTeam?: string | null;
  bowlingTeam?: string | null;
  runs?: number | null;
  wickets?: number | null;
  overs?: number | null;
  runRate?: number | null;
  requiredRunRate?: number | null;
  target?: number | null;
  infoSource?: string;
};

type FeedHighlights = {
  topScorers: Array<{ name: string; runs: number; balls: number }>;
  topBowlers: Array<{ name: string; wickets: number; runs: number }>;
  powerplayRuns?: number | null;
  deathOversRuns?: number | null;
  highestPartnership?: { runs: number; players: string[] } | null;
};

type FeedInsights = {
  liveSnapshot: LiveSnapshot | null;
  inningsSnapshots: Record<number, LiveSnapshot>;
  series: Record<number, FeedSeries>;
  highlights: FeedHighlights | null;
};

function mergeLiveSnapshots(
  apiLive: MatchStatsResponse["scoreboard"]["live"],
  feedInsights: FeedInsights
) {
  const snapshot = feedInsights.liveSnapshot;
  if (!snapshot) {
    return { ...apiLive, infoSource: "API" };
  }

  return {
    battingTeam: snapshot.battingTeam ?? apiLive.battingTeam,
    bowlingTeam: snapshot.bowlingTeam ?? apiLive.bowlingTeam,
    runs: snapshot.runs ?? apiLive.runs,
    wickets: snapshot.wickets ?? apiLive.wickets,
    overs: snapshot.overs ?? apiLive.overs,
    runRate: snapshot.runRate ?? apiLive.runRate,
    requiredRunRate: snapshot.requiredRunRate ?? apiLive.requiredRunRate,
    target: snapshot.target ?? apiLive.target,
    infoSource: "Feed",
  };
}

function buildFeedInsights(
  events: RawMatchEvent[],
  playerDirectory: Record<string, string>
): FeedInsights {
  const battingMap: Record<
    number,
    { slug: string; label: string; opponent: string }
  > = {
    1: {
      slug: "australia",
      label: rawMatchMetadata.teams.team1?.name ?? "Australia",
      opponent: rawMatchMetadata.teams.team2?.name ?? "England",
    },
    2: {
      slug: "england",
      label: rawMatchMetadata.teams.team2?.name ?? "England",
      opponent: rawMatchMetadata.teams.team1?.name ?? "Australia",
    },
  };

  const series: Record<number, FeedSeries> = {};
  const snapshots: Record<number, LiveSnapshot> = {};
  let highlights: FeedHighlights | null = null;
  let chaseTarget: number | null = null;
  let requiredRunRate: number | null = null;

  for (const event of events) {
    const inningsInfo = event.innings
      ? battingMap[event.innings]
      : undefined;

    if (event.chase_stats) {
      chaseTarget = event.chase_stats.target ?? chaseTarget;
      requiredRunRate =
        event.chase_stats.required_run_rate ?? requiredRunRate;
    }

    if (event.sub_type === "innings_summary") {
      highlights = formatHighlights(event, playerDirectory);
    }

    if (!inningsInfo) {
      continue;
    }

    const snapshot = extractSnapshot(event, inningsInfo.slug);
    if (!snapshot) {
      continue;
    }

    const overDecimal =
      calculateOverDecimal(event) ??
      (typeof snapshot.overs === "number" ? snapshot.overs : null);

    const point: SeriesPoint = {
      over: typeof overDecimal === "number" ? overDecimal : 0,
      runs: snapshot.runs ?? 0,
    };

    if (!series[event.innings]) {
      series[event.innings] = {
        label: inningsInfo.label,
        points: [],
      };
    }
    series[event.innings].points.push(point);

    snapshots[event.innings] = {
      battingTeam: inningsInfo.label,
      bowlingTeam: inningsInfo.opponent,
      runs: snapshot.runs ?? null,
      wickets: snapshot.wickets ?? null,
      overs: overDecimal ?? null,
      runRate: snapshot.run_rate ?? null,
      infoSource: "Feed",
    };
  }

  const liveSnapshot = snapshots[2] ?? snapshots[1] ?? null;
  if (liveSnapshot) {
    liveSnapshot.target = chaseTarget ?? liveSnapshot.target ?? null;
    liveSnapshot.requiredRunRate =
      requiredRunRate ?? liveSnapshot.requiredRunRate ?? null;
  }

  return {
    liveSnapshot,
    inningsSnapshots: snapshots,
    series,
    highlights,
  };
}

function extractSnapshot(event: RawMatchEvent, slug: string) {
  const sources = [
    event.team_stats,
    event.team_stats_update,
    event.final_team_stats,
  ];

  for (const source of sources) {
    if (source && slug in source) {
      return source[slug] as {
        runs?: number;
        wickets?: number;
        overs?: number;
        run_rate?: number;
      };
    }
  }

  return null;
}

function calculateOverDecimal(event: RawMatchEvent) {
  if (typeof event.over_number !== "number") {
    return null;
  }
  const base = Math.max(event.over_number - 1, 0);
  const balls = typeof event.ball_number === "number" ? event.ball_number : 0;
  return base + balls / 6;
}

function formatHighlights(
  event: RawMatchEvent,
  playerDirectory: Record<string, string>
): FeedHighlights {
  const topScorers =
    event.top_scorers?.map((entry) => ({
      name: playerDirectory[entry.player] ?? prettyId(entry.player),
      runs: entry.runs,
      balls: entry.balls,
    })) ?? [];

  const topBowlers =
    event.top_wicket_takers?.map((entry) => ({
      name: playerDirectory[entry.player] ?? prettyId(entry.player),
      wickets: entry.wickets,
      runs: entry.runs,
    })) ?? [];

  return {
    topScorers,
    topBowlers,
    powerplayRuns: event.match_highlights?.powerplay_runs ?? null,
    deathOversRuns: event.match_highlights?.death_overs_runs ?? null,
    highestPartnership: event.match_highlights?.highest_partnership ?? null,
  };
}

function prettyId(id: string) {
  return id
    .split("_")
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");
}

function buildPlayerDirectory(metadata: RawMatchMetadata) {
  const map: Record<string, string> = {};
  const register = (
    players?: Array<{ id: string; name: string }>
  ) => {
    players?.forEach((player) => {
      map[player.id] = player.name;
    });
  };
  register(metadata.teams.team1?.players);
  register(metadata.teams.team2?.players);
  return map;
}

function InningsHighlights({ data }: { data: FeedHighlights }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {data.topScorers.length ? (
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Top scorers
          </p>
          <ul className="mt-2 space-y-2 text-sm text-white/80">
            {data.topScorers.map((scorer) => (
              <li key={scorer.name} className="flex justify-between">
                <span>{scorer.name}</span>
                <span>
                  {scorer.runs} ({scorer.balls})
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {data.topBowlers.length ? (
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Wicket takers
          </p>
          <ul className="mt-2 space-y-2 text-sm text-white/80">
            {data.topBowlers.map((bowler) => (
              <li key={bowler.name} className="flex justify-between">
                <span>{bowler.name}</span>
                <span>
                  {bowler.wickets}/{bowler.runs}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-white/40">
          Phase summary
        </p>
        <ul className="mt-2 space-y-2 text-sm text-white/80">
          {typeof data.powerplayRuns === "number" ? (
            <li>Powerplay: {data.powerplayRuns} runs</li>
          ) : null}
          {typeof data.deathOversRuns === "number" ? (
            <li>Death overs: {data.deathOversRuns} runs</li>
          ) : null}
          {data.highestPartnership ? (
            <li>
              Partnership: {data.highestPartnership.runs} (
              {data.highestPartnership.players.join(" & ")})
            </li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}

