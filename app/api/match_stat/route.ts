import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const DATA_DIRECTORY = path.join(process.cwd(), "cricket-data");

type MatchMetadata = {
  match_id?: string;
  series?: string;
  format?: string;
  date?: string;
  venue?: string;
  city?: string;
  toss?: { winner?: string; decision?: string };
  teams?: {
    team1?: {
      name?: string;
      players?: Array<{ id: string; name: string }>;
    };
    team2?: {
      name?: string;
      players?: Array<{ id: string; name: string }>;
    };
  };
  innings?: Array<{
    number?: number;
    batting_team?: string;
    bowling_team?: string;
    total_runs?: number;
    total_wickets?: number;
    total_overs?: number;
    target?: number;
  }>;
  result?: {
    status?: string;
    note?: string;
    projected_winner?: string;
    projected_margin?: string;
  };
  feed_files_available?: string[];
  umpires?: Array<{ name: string; role: string }>;
  match_referee?: string;
};

type MatchStatsEvent = {
  event_id: string;
  event_type?: string;
  sub_type?: string;
  match_id?: string;
  innings?: number;
  over_number?: number;
  ball_number?: number;
  timestamp?: string;
  team_stats?: Record<string, any>;
  batsman_stats?: Record<string, any>;
  bowler_stats?: Record<string, any>;
  partnership_stats?: Record<string, any>;
  boundary_stats?: Record<string, any>;
  match_situation?: Record<string, any>;
  chase_stats?: Record<string, any>;
  wicket_impact?: Record<string, any>;
};

type CommentaryEvent = {
  event_id: string;
  sub_type?: string;
  innings?: number;
  over_number?: number;
  ball_number?: number;
  timestamp?: string;
  commentator_id?: string;
  commentary_text?: string;
};

type PlayerDirectory = Record<
  string,
  { name: string; team: string | undefined }
>;

type TimelineEntry = {
  id: string;
  source: "match_statistics" | "commentary";
  type: string;
  innings: number | null;
  over: number | null;
  ball: number | null;
  summary: string;
  timestamp: string;
  extra?: Record<string, unknown>;
};

export async function GET() {
  try {
    const [metadata, statsEvents, commentaryEvents] = await Promise.all([
      readJsonFile<MatchMetadata>("match-metadata.json"),
      readJsonFile<MatchStatsEvent[]>("match-statistics-feed.json"),
      readJsonFile<CommentaryEvent[]>("commentary-feed.json"),
    ]);

    const normalized = buildAggregatedPayload(
      metadata,
      statsEvents ?? [],
      commentaryEvents ?? []
    );

    return NextResponse.json(normalized);
  } catch (error) {
    console.error("Live stats aggregation failed", error);
    return NextResponse.json(
      { error: "Unable to aggregate live match statistics." },
      { status: 500 }
    );
  }
}

async function readJsonFile<T>(fileName: string): Promise<T | null> {
  try {
    const absolutePath = path.join(DATA_DIRECTORY, fileName);
    const contents = await fs.readFile(absolutePath, "utf-8");
    return JSON.parse(contents) as T;
  } catch (error) {
    console.error(`Unable to read data feed: ${fileName}`, error);
    return null;
  }
}

function buildAggregatedPayload(
  metadata: MatchMetadata | null,
  statsEvents: MatchStatsEvent[],
  commentaryEvents: CommentaryEvent[]
) {
  const stats = Array.isArray(statsEvents) ? statsEvents : [];
  const commentary = Array.isArray(commentaryEvents) ? commentaryEvents : [];
  const playerDirectory = buildPlayerDirectory(metadata);
  const latestStatsEvent = pickLatestEvent(stats);
  const latestChaseEvent = pickLatestChaseEvent(stats);

  const match = normalizeMatch(metadata);
  const scoreboard = normalizeScoreboard(
    metadata,
    latestStatsEvent,
    latestChaseEvent
  );
  const players = normalizePlayers(latestStatsEvent, playerDirectory);
  const timeline = normalizeTimeline(stats, commentary, playerDirectory);
  const matchStatus = normalizeMatchStatus(
    metadata,
    latestStatsEvent,
    latestChaseEvent
  );

  return {
    match,
    scoreboard,
    players,
    timeline,
    matchStatus,
    sources: {
      feedsAvailable: metadata?.feed_files_available ?? [],
      health: {
        metadata: metadata ? "ok" : "missing",
        matchStatistics: stats.length ? "ok" : "missing",
        commentary: commentary.length ? "ok" : "missing",
      },
    },
    meta: {
      lastUpdated: matchStatus.lastUpdated,
      eventCount: stats.length,
      commentaryCount: commentary.length,
    },
  };
}

function normalizeMatch(metadata: MatchMetadata | null) {
  if (!metadata) {
    return null;
  }

  return {
    id: metadata.match_id,
    series: metadata.series,
    format: metadata.format,
    date: metadata.date,
    venue: metadata.venue,
    city: metadata.city,
    toss: metadata.toss,
    teams: {
      home: metadata.teams?.team1?.name,
      away: metadata.teams?.team2?.name,
    },
    officials: {
      umpires: metadata.umpires,
      referee: metadata.match_referee,
    },
  };
}

function normalizeScoreboard(
  metadata: MatchMetadata | null,
  latestEvent: MatchStatsEvent | null,
  latestChaseEvent: MatchStatsEvent | null
) {
  const inningsSummary = metadata?.innings ?? [];
  const chaseStats = latestChaseEvent?.chase_stats ?? {};

  const teams = {
    batting: resolveBattingTeam(metadata, latestEvent),
    bowling: resolveBowlingTeam(metadata, latestEvent),
  };

  const battingSlug = teams.batting ? slugify(teams.batting) : undefined;
  const bowlingSlug = teams.bowling ? slugify(teams.bowling) : undefined;

  const battingStats =
    (battingSlug && latestEvent?.team_stats?.[battingSlug]) || null;
  const bowlingStats =
    (bowlingSlug && latestEvent?.team_stats?.[bowlingSlug]) || null;

  const live = {
    battingTeam: teams.batting,
    bowlingTeam: teams.bowling,
    runs: battingStats?.runs ?? null,
    wickets: battingStats?.wickets ?? null,
    overs: battingStats?.overs ?? null,
    runRate: battingStats?.run_rate ?? null,
    requiredRunRate:
      chaseStats.required_run_rate ?? bowlingStats?.required_run_rate ?? null,
    target:
      chaseStats.target ??
      metadata?.innings?.find((inning) => inning.number === 1)?.target ??
      null,
    winProbability: chaseStats.win_probability ?? null,
  };

  return {
    innings: inningsSummary.map((inning) => ({
      number: inning.number,
      battingTeam: inning.batting_team,
      bowlingTeam: inning.bowling_team,
      runs: inning.total_runs,
      wickets: inning.total_wickets,
      overs: inning.total_overs,
      target: inning.target,
    })),
    live,
    runRateTrend: latestEvent?.match_situation?.run_rate_trend ?? null,
  };
}

function normalizePlayers(
  latestEvent: MatchStatsEvent | null,
  directory: PlayerDirectory
) {
  const batting =
    latestEvent?.batsman_stats && typeof latestEvent.batsman_stats === "object"
      ? Object.entries(latestEvent.batsman_stats).map(
          ([playerId, statsDetails]) => ({
            playerId,
            name: directory[playerId]?.name ?? playerId,
            team: directory[playerId]?.team,
            runs: statsDetails.runs ?? 0,
            balls: statsDetails.balls ?? 0,
            strikeRate: statsDetails.strike_rate ?? null,
            fours: statsDetails.fours ?? 0,
            sixes: statsDetails.sixes ?? 0,
            out: statsDetails.out ?? false,
          })
        )
      : [];

  const bowling =
    latestEvent?.bowler_stats && typeof latestEvent.bowler_stats === "object"
      ? Object.entries(latestEvent.bowler_stats).map(
          ([playerId, statsDetails]) => ({
            playerId,
            name: directory[playerId]?.name ?? playerId,
            team: directory[playerId]?.team,
            overs: statsDetails.overs ?? 0,
            maidens: statsDetails.maidens ?? 0,
            runs: statsDetails.runs ?? 0,
            wickets: statsDetails.wickets ?? 0,
            economy: statsDetails.economy ?? null,
            dots: statsDetails.dots ?? 0,
          })
        )
      : [];

  return {
    batting,
    bowling,
    partnership: latestEvent?.partnership_stats?.current ?? null,
  };
}

function normalizeTimeline(
  statsEvents: MatchStatsEvent[],
  commentaryEvents: CommentaryEvent[],
  directory: PlayerDirectory
): TimelineEntry[] {
  const statsTimeline = statsEvents.map((event) => ({
    id: event.event_id,
    source: "match_statistics" as const,
    type: event.sub_type ?? event.event_type ?? "event",
    innings: event.innings ?? null,
    over: event.over_number ?? null,
    ball: event.ball_number ?? null,
    summary: describeStatsEvent(event, directory),
    timestamp: event.timestamp ?? new Date().toISOString(),
    extra: {
      matchSituation: event.match_situation ?? undefined,
      partnership: event.partnership_stats ?? undefined,
    },
  }));

  const commentaryTimeline = commentaryEvents.map((event) => ({
    id: event.event_id,
    source: "commentary" as const,
    type: event.sub_type ?? "commentary",
    innings: event.innings ?? null,
    over: event.over_number ?? null,
    ball: event.ball_number ?? null,
    summary: event.commentary_text ?? "",
    timestamp: event.timestamp ?? new Date().toISOString(),
    extra: {
      commentator: event.commentator_id,
    },
  }));

  return [...statsTimeline, ...commentaryTimeline]
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )
    .slice(-60);
}

function normalizeMatchStatus(
  metadata: MatchMetadata | null,
  latestEvent: MatchStatsEvent | null,
  latestChaseEvent: MatchStatsEvent | null
) {
  const latestTimestamp =
    latestEvent?.timestamp ??
    latestChaseEvent?.timestamp ??
    new Date().toISOString();

  return {
    status: metadata?.result?.status ?? "unknown",
    note: metadata?.result?.note ?? null,
    phase: latestEvent?.match_situation?.phase ?? null,
    momentum: latestEvent?.match_situation?.momentum_team ?? null,
    pressureIndex:
      latestEvent?.match_situation?.pressure_index ??
      latestChaseEvent?.wicket_impact?.pressure_increase ??
      null,
    winProbability: latestChaseEvent?.chase_stats?.win_probability ?? null,
    projectedWinner: metadata?.result?.projected_winner ?? null,
    projectedMargin: metadata?.result?.projected_margin ?? null,
    lastEventId: latestEvent?.event_id ?? latestChaseEvent?.event_id ?? null,
    lastUpdated: latestTimestamp,
  };
}

function buildPlayerDirectory(metadata: MatchMetadata | null): PlayerDirectory {
  const directory: PlayerDirectory = {};
  if (!metadata?.teams) {
    return directory;
  }

  const registerPlayers = (
    players: Array<{ id: string; name: string }> | undefined,
    teamName: string | undefined
  ) => {
    players?.forEach((player) => {
      if (player.id) {
        directory[player.id] = {
          name: player.name ?? player.id,
          team: teamName,
        };
      }
    });
  };

  registerPlayers(metadata.teams.team1?.players, metadata.teams.team1?.name);
  registerPlayers(metadata.teams.team2?.players, metadata.teams.team2?.name);

  return directory;
}

function resolveBattingTeam(
  metadata: MatchMetadata | null,
  latestEvent: MatchStatsEvent | null
) {
  if (!metadata || !latestEvent?.innings) {
    return null;
  }

  if (latestEvent.innings === 1) {
    return metadata.teams?.team1?.name ?? null;
  }

  if (latestEvent.innings === 2) {
    return metadata.teams?.team2?.name ?? null;
  }

  return null;
}

function resolveBowlingTeam(
  metadata: MatchMetadata | null,
  latestEvent: MatchStatsEvent | null
) {
  if (!metadata || !latestEvent?.innings) {
    return null;
  }

  if (latestEvent.innings === 1) {
    return metadata.teams?.team2?.name ?? null;
  }

  if (latestEvent.innings === 2) {
    return metadata.teams?.team1?.name ?? null;
  }

  return null;
}

function pickLatestEvent(events: MatchStatsEvent[]) {
  return events.reduce<MatchStatsEvent | null>((latest, event) => {
    if (!event?.timestamp) {
      return latest;
    }

    if (!latest?.timestamp) {
      return event;
    }

    return new Date(event.timestamp).getTime() >
      new Date(latest.timestamp).getTime()
      ? event
      : latest;
  }, null);
}

function pickLatestChaseEvent(events: MatchStatsEvent[]) {
  return events.reduce<MatchStatsEvent | null>((latest, event) => {
    if (!event?.chase_stats?.timestamp && !event?.timestamp) {
      return latest;
    }

    if (!event.chase_stats) {
      return latest;
    }

    if (!latest?.timestamp) {
      return event;
    }

    return new Date(event.timestamp ?? 0).getTime() >
      new Date(latest.timestamp ?? 0).getTime()
      ? event
      : latest;
  }, null);
}

function describeStatsEvent(
  event: MatchStatsEvent,
  directory: PlayerDirectory
) {
  if (event.sub_type === "wicket_fall") {
    const fallen = event.partnership_stats?.fallen;
    const dismissedId = Array.isArray(fallen?.[0]?.players)
      ? fallen?.[0]?.players[0]
      : undefined;
    const dismissedName =
      (dismissedId && directory[dismissedId]?.name) || dismissedId || "Wicket";
    return `${dismissedName} dismissed`;
  }

  if (event.sub_type === "boundary_scored") {
    const boundary = event.boundary_stats?.boundary_type ?? "Boundary";
    return `${boundary} scored`;
  }

  if (event.sub_type === "innings_summary") {
    return "Innings summary updated";
  }

  if (event.sub_type === "chase_progress") {
    const score = event.chase_stats?.current_score;
    const runsNeeded = event.chase_stats?.runs_needed;
    return `Chase update: ${score} / target needs ${runsNeeded}`;
  }

  if (event.sub_type === "over_completion") {
    const over = event.over_number ?? 0;
    const runs = event.team_stats
      ? Object.values(event.team_stats)[0]?.runs
      : undefined;
    return `Over ${over} complete${runs ? `, runs ${runs}` : ""}`;
  }

  return event.sub_type ?? event.event_type ?? "Match event";
}

function slugify(value?: string) {
  return value?.toLowerCase().replace(/\s+/g, "_") ?? "";
}
