import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const MOCK_DATA_PATH = path.join(
  process.cwd(),
  "cricket-data",
  "mock_game_data.json"
);

type MatchStatus = "live" | "finished" | "drawn" | "scheduled" | "tied";
type MatchOutcome = "home_win" | "away_win" | "draw" | "tie" | null | undefined;

type MockMatch = {
  match_id: string;
  sport: "cricket" | "soccer";
  competition: string;
  stage: string;
  status: MatchStatus;
  status_detail?: string;
  start_time_iso: string;
  venue: string;
  last_updated: string;
  teams: {
    home: {
      name: string;
      short_name: string;
      score: string;
      wickets?: number;
      overs?: number;
      badge?: string;
    };
    away: {
      name: string;
      short_name: string;
      score: string;
      wickets?: number;
      overs?: number;
      badge?: string;
    };
  };
  live_details?: {
    minutes_played?: number;
    overs_completed?: number;
    balls_completed?: number;
    powerplay?: string;
    extra_info?: string;
  };
  result?: {
    outcome: MatchOutcome;
    margin?: string;
    player_of_match?: string;
  };
};

type StatusIndicator = {
  label: string;
  color: string;
  emphasis?: "normal" | "high";
  icon: "dot" | "flag" | "warning" | "check";
};

type ApiFilters = {
  sport?: string;
  status?: MatchStatus;
  competition?: string;
  matchId?: string;
  limit?: number;
};

export async function GET(request: Request) {
  try {
    const data = await readMockMatches();
    const filters = parseFilters(request.url);
    const filteredMatches = applyFilters(data, filters);
    const normalized = filteredMatches.map(normalizeMatchRow);

    return NextResponse.json({
      matches: normalized,
      summary: {
        totalAvailable: data.length,
        returned: normalized.length,
        filters,
      },
    });
  } catch (error) {
    console.error("Unable to load mock score data", error);
    return NextResponse.json(
      { error: "Unable to fetch mock match scores." },
      { status: 500 }
    );
  }
}

async function readMockMatches(): Promise<MockMatch[]> {
  const contents = await fs.readFile(MOCK_DATA_PATH, "utf-8");
  const parsed = JSON.parse(contents);
  return Array.isArray(parsed) ? parsed : [];
}

function parseFilters(url: string): ApiFilters {
  const { searchParams } = new URL(url);
  const limit = Number.parseInt(searchParams.get("limit") ?? "", 10);

  return {
    sport: searchParams.get("sport")?.toLowerCase(),
    status: searchParams.get("status")?.toLowerCase() as MatchStatus | undefined,
    competition: searchParams.get("competition")?.toLowerCase(),
    matchId: searchParams.get("matchId") ?? undefined,
    limit: Number.isFinite(limit) && limit > 0 ? limit : undefined,
  };
}

function applyFilters(matches: MockMatch[], filters: ApiFilters) {
  let filtered = matches.filter((match) => {
    if (filters.matchId && match.match_id !== filters.matchId) {
      return false;
    }
    if (filters.sport && match.sport.toLowerCase() !== filters.sport) {
      return false;
    }
    if (filters.status && match.status.toLowerCase() !== filters.status) {
      return false;
    }
    if (
      filters.competition &&
      match.competition.toLowerCase() !== filters.competition
    ) {
      return false;
    }
    return true;
  });

  if (filters.limit) {
    filtered = filtered.slice(0, filters.limit);
  }

  return filtered;
}

function normalizeMatchRow(match: MockMatch) {
  const statusIndicator = buildStatusIndicator(
    match.status,
    match.result?.outcome
  );

  return {
    matchId: match.match_id,
    sport: match.sport,
    competition: match.competition,
    stage: match.stage,
    startTime: match.start_time_iso,
    venue: match.venue,
    status: match.status,
    statusDetail: match.status_detail,
    statusIndicator,
    teams: match.teams,
    scoreboard: buildScoreboard(match),
    liveDetails: match.live_details ?? null,
    result: match.result ?? null,
    visualCue: pickVisualCue(statusIndicator),
    lastUpdated: match.last_updated,
  };
}

function buildScoreboard(match: MockMatch) {
  if (match.sport === "cricket") {
    return {
      summary: `${match.teams.home.score} vs ${match.teams.away.score}`,
      wickets: {
        home: match.teams.home.wickets ?? null,
        away: match.teams.away.wickets ?? null,
      },
      overs: {
        home: match.teams.home.overs ?? null,
        away: match.teams.away.overs ?? null,
      },
    };
  }

  return {
    summary: `${match.teams.home.score} - ${match.teams.away.score}`,
  };
}

function buildStatusIndicator(
  status: MatchStatus,
  outcome: MatchOutcome
): StatusIndicator {
  switch (status) {
    case "live":
      return { label: "Live", color: "#ff3b30", emphasis: "high", icon: "dot" };
    case "finished":
      return {
        label: outcome === "home_win" ? "Home Won" : "Final",
        color: "#34c759",
        icon: "check",
      };
    case "drawn":
      return {
        label: "Draw",
        color: "#ffcc00",
        emphasis: "high",
        icon: "warning",
      };
    case "tied":
      return {
        label: "Tied",
        color: "#ff9500",
        emphasis: "high",
        icon: "warning",
      };
    case "scheduled":
    default:
      return { label: "Upcoming", color: "#8e8e93", icon: "flag" };
  }
}

function pickVisualCue(indicator: StatusIndicator) {
  if (indicator.label === "Draw" || indicator.label === "Tied") {
    return { type: "pill", accent: indicator.color };
  }

  if (indicator.label === "Live") {
    return { type: "pulse", accent: indicator.color };
  }

  return { type: "badge", accent: indicator.color };
}

