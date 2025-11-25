import { NextResponse } from "next/server";

import { CommentaryPair, findCommentaryPair } from "@/lib/commentary";

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
const DEFAULT_GEMINI_URL = `https://generativelanguage.googleapis.com/v1/models/${GEMINI_MODEL}:generateContent`;
const GEMINI_API_URL = process.env.GEMINI_API_URL ?? DEFAULT_GEMINI_URL;

type PreferencePayload = {
  favoriteHero?: string;
  musicDirector?: string;
  politician?: string;
  vibe?: string;
};

type CommentaryRequest = {
  eventId: string;
  preferences?: PreferencePayload;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
};

export async function POST(req: Request) {
  let payload: CommentaryRequest;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (!payload.eventId) {
    return NextResponse.json(
      { error: "eventId is required." },
      { status: 400 }
    );
  }

  const pair = findCommentaryPair(payload.eventId);

  if (!pair) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const start = Date.now();
  const apiKey = process.env.GEMINI_API_KEY;
  let aiText = "";
  let source: "gemini" | "fallback" = "gemini";

  if (!apiKey) {
    aiText = buildFallbackCommentary(pair, payload.preferences);
    source = "fallback";
  } else {
    try {
      aiText = await callGemini(apiKey, pair, payload.preferences);
    } catch (error) {
      console.error("Gemini request failed", error);
      aiText = buildFallbackCommentary(pair, payload.preferences);
      source = "fallback";
    }
  }

  const latency = Date.now() - start;

  return NextResponse.json({
    event: summarizePair(pair),
    ai: {
      summary: aiText,
      preferences: payload.preferences ?? {},
    },
    meta: {
      source,
      latencyMs: latency,
      model: GEMINI_MODEL,
    },
  });
}

async function callGemini(
  apiKey: string,
  pair: CommentaryPair,
  preferences?: PreferencePayload
) {
  const prompt = buildPrompt(pair, preferences);

  const response = await fetch(resolveGeminiUrl(apiKey), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.85,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 180,
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Gemini request failed: ${response.status} ${response.statusText} - ${errorBody}`
    );
  }

  const json = (await response.json()) as GeminiResponse;
  const text = json.candidates
    ?.flatMap((candidate) => candidate.content?.parts ?? [])
    .map((part) => part.text?.trim())
    .filter(Boolean)
    .join(" ")
    .trim();

  if (!text) {
    throw new Error("Gemini returned empty content.");
  }

  return text;
}

function buildPrompt(pair: CommentaryPair, preferences?: PreferencePayload) {
  const delivery = pair.delivery
    ? `Delivery note: ${pair.delivery.commentary_text}. Tone: ${pair.delivery.tone}.`
    : "Delivery note unavailable.";
  const outcome = pair.outcome
    ? `Outcome note: ${pair.outcome.commentary_text}. Tone: ${pair.outcome.tone}.`
    : "Outcome note unavailable.";

  const preferenceLines = [
    preferences?.favoriteHero &&
      `Favorite comic hero: ${preferences.favoriteHero}`,
    preferences?.musicDirector &&
      `Preferred music director: ${preferences.musicDirector}`,
    preferences?.politician && `Admired politician: ${preferences.politician}`,
    preferences?.vibe && `User vibe preference: ${preferences.vibe}`,
  ]
    .filter(Boolean)
    .join("\n");

  return `
You are an expressive cricket commentator who must write a fresh, vivid, two-to-three sentence snippet about the referenced ball.
Rules:
- Never copy sentences verbatim from the feed notes. Rephrase everything.
- Highlight the delivery, shot/result, and atmosphere.
- Weave in subtle nods to the user's pop-culture preferences without breaking the cricket narrative.
- Keep language concise, modern, and channel-agnostic. Avoid hashtags, emojis, or slang that feels forced.

Match context:
- Match ID: ${pair.matchId}
- Innings ${pair.innings}, over ${pair.over}, ball ${pair.ball}
- Historical tones: ${pair.tones.join(", ") || "neutral"}
- Keywords from on-ground chatter: ${
    pair.keywords.slice(0, 8).join(", ") || "n/a"
  }

Raw analyst feed (do NOT repeat word-for-word):
${delivery}
${outcome}

User preferences (optional):
${preferenceLines || "No special preferences provided."}

Craft the final commentary now.
  `.trim();
}

function buildFallbackCommentary(
  pair: CommentaryPair,
  preferences?: PreferencePayload
) {
  const tone = pair.tones[0] ?? "measured";
  const [primary, secondary] = extractNames(pair);
  const actor = primary ?? "the striker";
  const bowler = secondary ?? "the bowler";

  const action = suggestAction(
    pair.keywords,
    pair.deliveryText,
    pair.outcomeText
  );
  const heroCue = preferences?.favoriteHero
    ? ` with a hint of ${preferences.favoriteHero}'s swagger`
    : "";
  const musicCue = preferences?.musicDirector
    ? `, almost as if ${preferences.musicDirector} scored the beat`
    : "";
  const politicsCue = preferences?.politician
    ? ` while keeping calm like ${preferences.politician}`
    : "";
  const vibeCue = preferences?.vibe
    ? ` Requested vibe: ${preferences.vibe}.`
    : "";

  const firstSentence = `Innings ${pair.innings}, over ${pair.over}.${pair.ball}: ${actor} keeps ${bowler} honest through a ${action}${heroCue}.`;
  const secondSentence = `The crowd feels the ${tone} pulse${musicCue}${politicsCue}.${vibeCue}`;

  return `${firstSentence} ${secondSentence}`.trim();
}

function summarizePair(pair: CommentaryPair) {
  return {
    id: pair.id,
    matchId: pair.matchId,
    innings: pair.innings,
    over: pair.over,
    ball: pair.ball,
    tones: pair.tones,
    keywords: pair.keywords,
    timestamp: pair.timestamp,
  };
}

function resolveGeminiUrl(apiKey: string) {
  const url = new URL(GEMINI_API_URL);
  url.searchParams.set("key", apiKey);
  return url.toString();
}

function extractNames(pair: CommentaryPair) {
  const text = [pair.delivery?.commentary_text, pair.outcome?.commentary_text]
    .filter(Boolean)
    .join(" ");
  const regex = /\b([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)\b/g;
  const names = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text))) {
    names.add(match[1]);
    if (names.size >= 3) break;
  }
  return Array.from(names);
}

function suggestAction(
  keywords: string[],
  delivery?: string,
  outcome?: string
) {
  const lowered = keywords.map((word) => word.toLowerCase());
  if (lowered.includes("six")) return "towering strike";
  if (lowered.includes("four")) return "crisp boundary";
  if (lowered.includes("yorker") || lowered.includes("perfect"))
    return "precision finish";
  if (lowered.includes("climbing")) return "rising delivery";
  const text = `${delivery ?? ""} ${outcome ?? ""}`.toLowerCase();
  if (text.includes("single")) return "nudged single";
  if (text.includes("appeal")) return "nervy shout";
  if (text.includes("lbw")) return "tight lbw call";
  return "composed exchange";
}
