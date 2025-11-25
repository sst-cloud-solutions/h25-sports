import commentaryFeed from "@/cricket-data/commentary-feed.json";

export type CommentaryFeedEvent = (typeof commentaryFeed)[number];

export type CommentaryPair = {
  id: string;
  matchId: string;
  innings: number;
  over: number;
  ball: number;
  timestamp: string;
  delivery?: CommentaryFeedEvent;
  outcome?: CommentaryFeedEvent;
  deliveryText?: string;
  outcomeText?: string;
  tones: string[];
  keywords: string[];
};

let cachedPairs: CommentaryPair[] | null = null;
let pairMap: Map<string, CommentaryPair> | null = null;

export function getCommentaryPairs(limit?: number) {
  ensurePairs();
  if (!cachedPairs) {
    return [];
  }
  return typeof limit === "number" ? cachedPairs.slice(0, limit) : cachedPairs;
}

export function findCommentaryPair(id: string) {
  ensurePairs();
  return pairMap?.get(id);
}

function ensurePairs() {
  if (cachedPairs && pairMap) return;

  const map = new Map<string, CommentaryPair>();

  for (const event of commentaryFeed as CommentaryFeedEvent[]) {
    if (
      typeof event.over_number !== "number" ||
      typeof event.ball_number !== "number" ||
      typeof event.innings !== "number"
    ) {
      continue;
    }

    const key = buildEventKey(event);

    if (!map.has(key)) {
      map.set(key, {
        id: key,
        matchId: event.match_id,
        innings: event.innings,
        over: event.over_number,
        ball: event.ball_number,
        timestamp: event.timestamp,
        tones: [],
        keywords: [],
      });
    }

    const pair = map.get(key)!;
    pair.timestamp = pickRecentTimestamp(pair.timestamp, event.timestamp);

    if (event.sub_type?.includes("delivery")) {
      pair.delivery = event;
      pair.deliveryText = event.commentary_text;
    } else if (!pair.outcome) {
      pair.outcome = event;
      pair.outcomeText = event.commentary_text;
    }

    if (event.tone && !pair.tones.includes(event.tone)) {
      pair.tones.push(event.tone);
    }
    if (Array.isArray(event.emphasis_words)) {
      for (const word of event.emphasis_words) {
        if (!pair.keywords.includes(word)) {
          pair.keywords.push(word);
        }
      }
    }
  }

  cachedPairs = Array.from(map.values()).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  pairMap = map;
}

function buildEventKey(event: CommentaryFeedEvent) {
  return [
    event.match_id,
    event.innings ?? 0,
    event.over_number ?? 0,
    event.ball_number ?? 0,
  ].join(":");
}

function pickRecentTimestamp(existing?: string, next?: string) {
  if (!existing) return next ?? "";
  if (!next) return existing;
  return new Date(next).getTime() > new Date(existing).getTime()
    ? next
    : existing;
}

