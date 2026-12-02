import { NextRequest, NextResponse } from "next/server";

const MODEL = "gemini-3.5-flash-lite";
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const requestCounts = new Map<string, { count: number; resetAt: number }>();

interface TripInput {
  destination: string;
  startDate: string;
  durationDays: number;
  groupSize: number;
  budgetPerPerson: number;
  currency: string;
  travelStyle: string;
  pace: string;
  interests: string[];
  dietaryNeeds: string;
  notes: string;
}

function isTripInput(value: unknown): value is TripInput {
  if (!value || typeof value !== "object") return false;
  const input = value as Partial<TripInput>;
  return (
    typeof input.destination === "string" &&
    input.destination.trim().length > 0 &&
    input.destination.length <= 120 &&
    typeof input.startDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(input.startDate) &&
    Number.isFinite(input.durationDays) && input.durationDays! >= 1 && input.durationDays! <= 10 &&
    Number.isFinite(input.groupSize) && input.groupSize! >= 1 && input.groupSize! <= 20 &&
    Number.isFinite(input.budgetPerPerson) && input.budgetPerPerson! >= 0 && input.budgetPerPerson! <= 1_000_000_000 &&
    typeof input.currency === "string" && /^[A-Z]{3}$/.test(input.currency) &&
    typeof input.travelStyle === "string" && input.travelStyle.length <= 80 &&
    typeof input.pace === "string" && input.pace.length <= 30 &&
    Array.isArray(input.interests) && input.interests.length <= 8 && input.interests.every((item) => typeof item === "string" && item.length <= 40) &&
    typeof input.dietaryNeeds === "string" && input.dietaryNeeds.length <= 120 &&
    typeof input.notes === "string" && input.notes.length <= 500
  );
}

function extractText(data: unknown): string {
  if (!data || typeof data !== "object") return "";
  const candidates = (data as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }).candidates;
  return candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim() || "";
}

export async function POST(request: NextRequest) {
  let payload: { mode?: unknown; input?: unknown; prompt?: unknown; context?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (payload.mode !== "itinerary" && payload.mode !== "chat" && payload.mode !== "agent") {
    return NextResponse.json({ error: "Unsupported Gemini request mode." }, { status: 400 });
  }
  if (payload.mode === "itinerary" && !isTripInput(payload.input)) {
    return NextResponse.json({ error: "A valid itinerary request is required." }, { status: 400 });
  }
  if ((payload.mode === "chat" || payload.mode === "agent") && (typeof payload.prompt !== "string" || !payload.prompt.trim() || payload.prompt.length > 2000)) {
    return NextResponse.json({ error: "Enter a question of 1–2,000 characters." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      mode: "fallback",
      reason: "Gemini API key is not configured. Using a personalized demo planner.",
    });
  }

  const itineraryInput = isTripInput(payload.input) ? payload.input : null;
  if (payload.mode === "itinerary" && !itineraryInput) {
    return NextResponse.json({ error: "A valid itinerary request is required." }, { status: 400 });
  }
  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const clientKey = forwardedIp || "local";
  const now = Date.now();
  const previous = requestCounts.get(clientKey);
  if (!previous || previous.resetAt <= now) {
    requestCounts.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else if (previous.count >= RATE_LIMIT_MAX_REQUESTS) {
    return NextResponse.json({ error: "Mochi is receiving many requests. Try again in a minute." }, { status: 429 });
  } else {
    previous.count += 1;
  }

  const tripContext = payload.context && typeof payload.context === "object"
    ? JSON.stringify(payload.context).slice(0, 3000)
    : "No saved context.";
  const prompt = payload.mode === "chat"
    ? `You are Mochi, WanderWith's practical group-travel planning agent. Help the traveler make a decision, tailor advice to the trip context when provided, and ask one short follow-up if an important detail is missing. Be transparent when details such as current prices, opening hours, weather, accessibility, or bookings have not been verified. Do not claim to have made bookings or changed saved trip data.

Trip context: ${tripContext}
Traveler's message: ${String(payload.prompt).trim()}`
    : payload.mode === "agent"
    ? `You are the planning layer for WanderWith, a travel-business operations assistant. Interpret the operator's spoken or typed request and return a safe staged plan. Do not claim to execute actions. Never invent IDs, recipients, locations, booking references, or external integrations. Only choose from the supported actions and the supplied local records. If a necessary detail is missing or ambiguous, return no actions and ask one concise clarification.

Supported action types:
- follow_up: follow up only leads whose local status is Pending; never include Confirmed leads.
- pickup_update: change a saved group trip's pickup time only when a valid time and saved pickup location exist.
- broadcast: prepare a demo notification to confirmed travellers only; this always requires human approval.
- payment_reminder: prepare a reminder for a booking marked Payment due; this always requires human approval.

Operator context: ${tripContext}
Operator request: ${String(payload.prompt).trim()}

Return ONLY JSON with this shape:
{"summary":"short summary","language":"English detected or Hindi / Hinglish detected","clarification":null,"actions":[{"type":"follow_up|pickup_update|broadcast|payment_reminder","destination":"exact saved destination","pickupTime":"HH:MM"}]}

Use an empty actions array when clarification is needed.`
    : `Act as WanderWith, a careful group-travel planning agent. Create a practical ${itineraryInput!.durationDays}-day itinerary for ${itineraryInput!.destination}.

Use the trip constraints:
- Start date: ${itineraryInput!.startDate}
- Group size: ${itineraryInput!.groupSize}
- Per-person budget: ${itineraryInput!.budgetPerPerson} ${itineraryInput!.currency}
- Travel style: ${itineraryInput!.travelStyle}; pace: ${itineraryInput!.pace}
- Interests: ${itineraryInput!.interests.join(", ") || "general discovery"}
- Dietary needs: ${itineraryInput!.dietaryNeeds || "none specified"}
- Traveler notes: ${itineraryInput!.notes || "none"}

Return ONLY JSON with this shape:
{"days":[{"day":1,"date":"YYYY-MM-DD","theme":"short theme","summary":"why this day fits the group","activities":[{"id":"day-1-activity-1","title":"activity or type of venue","category":"food|culture|nature|adventure|rest|explore","time":"09:00","durationMinutes":90,"estimatedCost":25,"completed":false,"insight":"brief reason or a clearly labeled estimate"}]}]}

Provide 4-6 appropriately paced activities per day. Use ${itineraryInput!.currency} for costs, keep each day's per-person cost within a reasonable share of the stated budget, and tailor choices to the interests, pace, dietary needs, group size and notes. Do not claim that hours, prices, availability, safety conditions, or reservations are verified. Prefer clearly labeled suggestions if exact local facts are uncertain.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: payload.mode === "itinerary" || payload.mode === "agent"
            ? { responseMimeType: "application/json", temperature: 0.7 }
            : { temperature: 0.7 },
        }),
        signal: AbortSignal.timeout(25000),
      },
    );

    if (!response.ok) {
      return NextResponse.json({ error: `Gemini API request failed (${response.status}).` }, { status: 502 });
    }

    const text = extractText(await response.json());
    if (!text) {
      return NextResponse.json({ error: "Gemini returned an empty itinerary." }, { status: 502 });
    }

    if (payload.mode === "chat") {
      return NextResponse.json({ mode: "gemini", text });
    }

    let result: unknown;
    try {
      result = JSON.parse(text);
    } catch {
      return NextResponse.json({ error: "Gemini returned an unreadable itinerary." }, { status: 502 });
    }

    if (payload.mode === "agent") {
      if (!result || typeof result !== "object" || !Array.isArray((result as { actions?: unknown }).actions)) {
        return NextResponse.json({ error: "Gemini returned an incomplete workflow plan." }, { status: 502 });
      }
      return NextResponse.json({ mode: "gemini", plan: result });
    }

    if (!result || typeof result !== "object" || !Array.isArray((result as { days?: unknown }).days)) {
      return NextResponse.json({ error: "Gemini returned an incomplete itinerary." }, { status: 502 });
    }

    return NextResponse.json({ mode: "gemini", days: (result as { days: unknown[] }).days });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gemini could not be reached.";
    return NextResponse.json({ error: `Gemini is unavailable: ${message}` }, { status: 502 });
  }
}
