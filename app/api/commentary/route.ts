import { NextResponse } from "next/server";
import { CommentaryPair, findCommentaryPair } from "@/lib/commentary";

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
const DEFAULT_GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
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

export async function POST(req: Request) {
  let payload: CommentaryRequest;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  if (!payload.eventId) {
    return NextResponse.json(
      { error: "eventId is required." },
      { status: 400 },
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

      if (!aiText) throw new Error("Empty AI content.");
    } catch (err) {
      console.error("Gemini request failed → fallback:", err);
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

/* -------------------------------------------------------------------------- */
/*                             GEMINI API CALL                                */
/* -------------------------------------------------------------------------- */

async function callGemini(
  apiKey: string,
  pair: CommentaryPair,
  preferences?: PreferencePayload,
): Promise<string> {
  const prompt = buildPrompt(pair, preferences);

  const response = await fetch(resolveGeminiUrl(apiKey), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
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
        maxOutputTokens: 4096, // UPDATED: increase from 180 → 4096
      },
    }),
  });

  const raw = await response.json();

  console.log("==== GEMINI RAW RESPONSE START ====");
  console.dir(raw, { depth: null });
  console.log("==== GEMINI RAW RESPONSE END ====");

  if (!response.ok) {
    throw new Error(
      `Gemini failed: ${response.status} ${response.statusText} → ${JSON.stringify(
        raw,
      )}`,
    );
  }

  if (raw?.promptFeedback?.blockReason) {
    throw new Error("Safety blocked: " + raw.promptFeedback.blockReason);
  }

  const text = extractGeminiText(raw);

  // FIXED → no more crashing
  if (!text) {
    const reason = raw?.candidates?.[0]?.finishReason;
    if (reason === "MAX_TOKENS") {
      console.warn(
        "! Gemini stopped early due to MAX_TOKENS. Returning empty text.",
      );
      return "";
    }
    console.warn("! Gemini returned no usable text.");
    return "";
  }

  return text.trim();
}

/* -------------------------------------------------------------------------- */
/*                        UNIVERSAL GEMINI TEXT PARSER                        */
/* -------------------------------------------------------------------------- */

function extractGeminiText(resp: any): string {
  if (!resp?.candidates?.length) return "";

  const candidate = resp.candidates[0];

  // NEW: Handle missing parts entirely
  if (!candidate?.content) return "";

  const partsArray = Array.isArray(candidate.content)
    ? candidate.content
    : [candidate.content];

  const texts: string[] = [];

  for (const block of partsArray) {
    if (!block?.parts) continue;

    for (const part of block.parts) {
      if (typeof part.text === "string") {
        texts.push(part.text);
      }
    }
  }

  return texts.join(" ").trim();
}

/* -------------------------------------------------------------------------- */
/*                                  PROMPT                                    */
/* -------------------------------------------------------------------------- */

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
You are an expressive cricket commentator who must write a fresh, vivid, 2–3 sentence snippet.
Rules:
- Never copy the feed notes verbatim.
- Describe delivery, shot, and atmosphere.
- Include subtle pop-culture references based on preferences.
- Keep tone modern and concise. No emojis or hashtags.

Match context:
- Match ID: ${pair.matchId}
- Innings ${pair.innings}, Over ${pair.over}, Ball ${pair.ball}
- Historical tones: ${pair.tones.join(", ") || "neutral"}
- Chatter keywords: ${pair.keywords.slice(0, 8).join(", ") || "n/a"}

Raw analyst feed:
${delivery}
${outcome}

User preferences:
${preferenceLines || "None provided."}

Create the final commentary now.
`.trim();
}

/* -------------------------------------------------------------------------- */
/*                             FALLBACK COMMENTARY                            */
/* -------------------------------------------------------------------------- */

function buildFallbackCommentary(
  pair: CommentaryPair,
  preferences?: PreferencePayload,
) {
  const tone = pair.tones[0] ?? "measured";
  const [primary, secondary] = extractNames(pair);
  const actor = primary ?? "the striker";
  const bowler = secondary ?? "the bowler";

  const action = suggestAction(
    pair.keywords,
    pair.deliveryText,
    pair.outcomeText,
  );

  const heroCue = preferences?.favoriteHero
    ? ` with a hint of ${preferences.favoriteHero}'s swagger`
    : "";
  const musicCue = preferences?.musicDirector
    ? `, almost as if ${preferences.musicDirector} scored the moment`
    : "";
  const politicsCue = preferences?.politician
    ? ` while staying calm like ${preferences.politician}`
    : "";
  const vibeCue = preferences?.vibe
    ? ` Requested vibe: ${preferences.vibe}.`
    : "";

  const firstSentence = `Innings ${pair.innings}, Over ${pair.over}.${pair.ball}: ${actor} checks ${bowler} with a ${action}${heroCue}.`;
  const secondSentence = `The crowd feels a ${tone} pulse${musicCue}${politicsCue}.${vibeCue}`;

  return `${firstSentence} ${secondSentence}`.trim();
}

/* -------------------------------------------------------------------------- */
/*                               UTILITIES                                    */
/* -------------------------------------------------------------------------- */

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
  let m;
  while ((m = regex.exec(text))) {
    names.add(m[1]);
    if (names.size >= 3) break;
  }
  return Array.from(names);
}

function suggestAction(
  keywords: string[],
  delivery?: string,
  outcome?: string,
) {
  const lowered = keywords.map((w) => w.toLowerCase());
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
