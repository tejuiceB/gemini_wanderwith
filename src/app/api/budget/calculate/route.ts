import { NextRequest, NextResponse } from "next/server";

/**
 * WanderWith — Single-Source Dynamic Budget Engine.
 *
 * AI-first (Mochi) with a high-accuracy deterministic fallback. This one route
 * is the shared source of truth for BOTH the web app and the Flutter app:
 *   1. Google Geocoding + Distance Matrix  → REAL road distance & travel time
 *   2. Live FX rates (open.er-api.com)      → real currency conversion
 *   3. Mochi AI (/v1/integrations/ai)       → itemized, choice-aware estimate
 *   4. Deterministic fallback               → factors pace, transport, vibe,
 *                                             group size, season & partial days
 *
 * The response shape is backward-compatible (tiers.{budget,comfort,luxury}
 * with the same breakdown keys) and only ADDS fields (distanceKm, durationText,
 * confidence, source), so existing callers keep working unchanged.
 */

interface BudgetRequest {
  origin: string;
  destination: string;
  durationDays: number;
  travelerCount: number;
  vibe?: string;
  pace?: string;
  transportPreference?: string;
  currency?: string;
  startDate?: string;
  endDate?: string;
  // Newly honored inputs (all optional — safe for old callers):
  arrivalTime?: string;      // Morning | Afternoon | Evening | Flexible
  departureTime?: string;    // Morning | Afternoon | Evening
  dietaryNeeds?: string;     // Pure Veg | Vegan | Halal | ... | None
  squadType?: string;        // Solo | Couple | Family | Friends | Business
  interests?: string[];
  budgetMode?: string;       // per_person | total_group
}

interface LatLng { lat: number; lng: number; }

interface GeocodeResult {
  formattedAddress: string;
  location: LatLng;
  city?: string;
  state?: string;
  country?: string;
}

const MAPS_API_KEY =
  process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
const BACKEND =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://je81eh0fc5.execute-api.us-east-1.amazonaws.com";

// ─── Currency: live FX with a cached fallback ──────────────────────────────
// INR is the calculation base. rates[X] = how many X per 1 INR.
const FALLBACK_RATES: Record<string, number> = {
  INR: 1, USD: 0.0116, EUR: 0.0108, GBP: 0.0092, AED: 0.0426,
  JPY: 1.82, THB: 0.38, SGD: 0.0156, AUD: 0.0182, CAD: 0.0164,
  IDR: 187, MYR: 0.055, CHF: 0.0104, NZD: 0.0197, ZAR: 0.21,
};

// Module-level cache (per serverless instance). Refreshed daily.
let fxCache: { rates: Record<string, number>; fetchedAt: number } | null = null;
const FX_TTL_MS = 24 * 60 * 60 * 1000;

async function getInrRate(currency: string): Promise<{ rate: number; live: boolean }> {
  if (currency === "INR") return { rate: 1, live: true };
  const now = Date.now();
  if (!fxCache || now - fxCache.fetchedAt > FX_TTL_MS) {
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/INR", {
        // Cache at the edge for a day too.
        next: { revalidate: 86400 },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.result === "success" && data.rates && typeof data.rates === "object") {
          fxCache = { rates: data.rates, fetchedAt: now };
        }
      }
    } catch {
      // fall through to fallback constants
    }
  }
  const liveRate = fxCache?.rates?.[currency];
  if (typeof liveRate === "number" && liveRate > 0) return { rate: liveRate, live: true };
  return { rate: FALLBACK_RATES[currency] ?? 1, live: false };
}

// ─── Distance: great-circle fallback ───────────────────────────────────────
function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

async function geocodePlace(placeName: string): Promise<GeocodeResult | null> {
  if (!placeName?.trim() || !MAPS_API_KEY) return null;
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      placeName.trim()
    )}&key=${MAPS_API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.status !== "OK" || !data.results?.[0]) return null;
    const r = data.results[0];
    let city = "", state = "", country = "";
    for (const comp of r.address_components || []) {
      if (comp.types.includes("locality")) city = comp.long_name;
      else if (comp.types.includes("administrative_area_level_1")) state = comp.long_name;
      else if (comp.types.includes("country")) country = comp.long_name;
    }
    return {
      formattedAddress: r.formatted_address || placeName,
      location: r.geometry.location,
      city: city || state || placeName,
      state,
      country: country || "India",
    };
  } catch {
    return null;
  }
}

/** Real road distance + travel time via Google Distance Matrix. */
async function drivingMatrix(
  o: LatLng,
  d: LatLng
): Promise<{ distanceKm: number; durationText: string; roadReachable: boolean } | null> {
  if (!MAPS_API_KEY) return null;
  try {
    const url =
      `https://maps.googleapis.com/maps/api/distancematrix/json?units=metric` +
      `&origins=${o.lat},${o.lng}&destinations=${d.lat},${d.lng}` +
      `&mode=driving&key=${MAPS_API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const el = data?.rows?.[0]?.elements?.[0];
    if (!el || el.status !== "OK") return { distanceKm: 0, durationText: "", roadReachable: false };
    const meters = el.distance?.value ?? 0;
    const secs = el.duration?.value ?? 0;
    const hours = Math.floor(secs / 3600);
    const mins = Math.round((secs % 3600) / 60);
    const durationText = hours > 0 ? `${hours}h ${mins}m by road` : `${mins}m by road`;
    return { distanceKm: Math.round(meters / 1000), durationText, roadReachable: meters > 0 };
  } catch {
    return null;
  }
}

// ─── AI-first: forward the enriched prompt to Mochi with the caller's token ──
async function tryMochiBudget(
  authHeader: string | null,
  prompt: string
): Promise<any | null> {
  if (!authHeader) return null; // AI-first needs an authenticated caller; else deterministic
  try {
    const res = await fetch(`${BACKEND}/v1/integrations/ai`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify({ prompt, context: { response_format: "json_object" } }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    // Extract text across possible backend shapes.
    let text: string | undefined =
      data?.text ?? data?.response ?? data?.output ?? data?.content;
    if (!text && Array.isArray(data?.candidates)) {
      text = data.candidates[0]?.content?.parts?.[0]?.text;
    }
    if (!text && data?.data) {
      text = data.data.text ?? data.data.response ?? data.data.output;
    }
    if (typeof text !== "string" || !text.trim()) return null;
    let clean = text.trim();
    if (clean.startsWith("```json")) clean = clean.slice(7);
    else if (clean.startsWith("```")) clean = clean.slice(3);
    if (clean.endsWith("```")) clean = clean.slice(0, -3);
    const parsed = JSON.parse(clean.trim());
    // Validate the AI actually produced usable tiers.
    const c = parsed?.tiers?.comfort;
    const perPerson = c?.per_person_cost ?? c?.perPersonCost;
    if (typeof perPerson === "number" && perPerson > 0) return parsed;
    return null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: BudgetRequest = await req.json();
    const {
      origin = "Your City",
      destination = "Manali",
      durationDays = 4,
      travelerCount = 1,
      vibe = "leisure",
      pace = "balanced",
      transportPreference = "public_transit",
      currency = "INR",
      startDate,
      arrivalTime = "Afternoon",
      departureTime = "Evening",
      dietaryNeeds = "None",
      squadType,
      interests,
      budgetMode = "per_person",
    } = body;

    const days = Math.max(durationDays, 1);
    const nights = days > 1 ? days - 1 : 1;
    const travelers = Math.max(travelerCount, 1);
    const { rate, live: fxLive } = await getInrRate(currency);

    // 1. Geocode both endpoints.
    const [geoOrigin, geoDest] = await Promise.all([
      geocodePlace(origin),
      geocodePlace(destination),
    ]);
    const originName = geoOrigin?.formattedAddress || origin;
    const destName = geoDest?.formattedAddress || destination;
    const originCountry = (geoOrigin?.country || "India").toLowerCase();
    const destCountry = (geoDest?.country || "India").toLowerCase();
    const isDomestic = originCountry === destCountry;

    // 2. REAL distance + travel time (Distance Matrix), Haversine fallback.
    let distanceKm = 600;
    let durationText = "";
    let roadReachable = isDomestic;
    if (geoOrigin?.location && geoDest?.location) {
      const straight = haversineKm(geoOrigin.location, geoDest.location);
      const matrix = await drivingMatrix(geoOrigin.location, geoDest.location);
      if (matrix && matrix.roadReachable && matrix.distanceKm > 0) {
        distanceKm = matrix.distanceKm;
        durationText = matrix.durationText;
        roadReachable = true;
      } else {
        // No road route (overseas / island) → treat as a flight leg.
        distanceKm = Math.round(straight * 1.3);
        durationText = `~${Math.max(1, Math.round(straight / 700))}h by air (approx.)`;
        roadReachable = false;
      }
    }

    // 3. Terrain + season signals.
    const destLower = destName.toLowerCase();
    const isMountain = /manali|himachal|spiti|leh|ladakh|kashmir|rishikesh|shimla|ooty|munnar|alps|nepal|sikkim|uttarakhand/.test(destLower);
    const isCoastal = /goa|kerala|bali|amalfi|phuket|maldives|gokarna|andaman/.test(destLower);
    const travelMonth = startDate ? new Date(startDate).getMonth() : new Date().getMonth();
    let seasonMultiplier = 1.0;
    let seasonLabel = "Pleasant Spring / Autumn";
    if (travelMonth >= 4 && travelMonth <= 6) {
      seasonMultiplier = isMountain ? 1.25 : 0.9;
      seasonLabel = isMountain ? "Peak Summer Season" : "Warm Shoulder Season";
    } else if (travelMonth >= 6 && travelMonth <= 8) {
      seasonMultiplier = isCoastal ? 0.8 : 0.85;
      seasonLabel = "Monsoon Green Season";
    } else if (travelMonth === 11 || travelMonth === 0) {
      seasonMultiplier = isCoastal ? 1.35 : 1.3;
      seasonLabel = "Peak Winter & Holiday Season";
    }

    // 4. Choice-aware multipliers (this is what makes it "according to user choices").
    const paceKey = (pace || "balanced").toLowerCase();
    // Relaxed = fewer paid stops/day; Packed = more.
    const activityPaceMult = paceKey.includes("relax") ? 0.75 : paceKey.includes("pack") ? 1.25 : 1.0;
    const localPaceMult = paceKey.includes("relax") ? 0.85 : paceKey.includes("pack") ? 1.2 : 1.0;

    const tp = (transportPreference || "public_transit").toLowerCase();
    // Local getting-around cost varies a lot by how they move.
    const transitMult =
      tp.includes("private") || tp.includes("cab") || tp.includes("driver") ? 2.2 :
      tp.includes("rental") || tp.includes("self") || tp.includes("car") ? 1.6 :
      tp.includes("walk") ? 0.6 : 1.0; // public transit baseline

    const vibeKey = (vibe || "leisure").toLowerCase();
    const foodVibeMult = /luxury|fine|gourmet|romantic|honeymoon/.test(vibeKey) ? 1.25
      : /budget|backpack|street/.test(vibeKey) ? 0.85 : 1.0;
    const activityVibeMult = /adventure|trek|sport|thrill|dive|ski/.test(vibeKey) ? 1.3
      : /relax|spa|beach|chill/.test(vibeKey) ? 0.85 : 1.0;

    // Dietary: fine-dining / premium diets nudge food up slightly.
    const dietMult = /vegan|gluten|allergy|allergies/i.test(dietaryNeeds) ? 1.08 : 1.0;

    // Partial days: arrival/departure eat into billable food+activity days.
    const arrivalLoss = /evening|night/i.test(arrivalTime) ? 0.7 : /afternoon/i.test(arrivalTime) ? 0.4 : 0.1;
    const departureLoss = /morning/i.test(departureTime) ? 0.6 : /afternoon/i.test(departureTime) ? 0.3 : 0.1;
    const effectiveActivityDays = Math.max(1, days - arrivalLoss - departureLoss);

    const rooms = Math.ceil(travelers / 2);

    // 5. Per-tier base rates (INR), then apply the multipliers above.
    const roundCurr = (inr: number) => {
      const v = inr * rate;
      return currency === "INR" || currency === "JPY" ? Math.round(v) : Math.round(v * 10) / 10;
    };

    // Transit bands by real distance / domesticity.
    let bT: number, cT: number, lT: number;
    let bN: string, cN: string, lN: string;
    if (!isDomestic || !roadReachable || distanceKm > 2500) {
      bT = 18000; cT = 35000; lT = 85000;
      bN = `Connecting economy flight + local transfer from ${geoOrigin?.city || origin}`;
      cN = `Direct economy flight + airport cab transfer`;
      lN = `Business/first-class flight + luxury private chauffeur`;
    } else if (distanceKm < 350) {
      bT = 600 + distanceKm * 1.5; cT = 1500 + distanceKm * 3.5; lT = 4000 + distanceKm * 8;
      bN = `Direct AC state bus / sleeper train from ${geoOrigin?.city || origin} (${distanceKm} km)`;
      cN = `Private AC taxi / intercity car (${distanceKm} km)`;
      lN = `Premium luxury SUV chauffeur, door to door`;
    } else if (distanceKm < 1000) {
      bT = 1200 + distanceKm * 1.8; cT = 3000 + distanceKm * 4.2; lT = 7500 + distanceKm * 9.5;
      bN = `Feeder to hub + Volvo/Express train (${distanceKm} km)`;
      cN = `Flight/Vande Bharat + private AC cab (${distanceKm} km)`;
      lN = `Direct flight + premium SUV transfer (${distanceKm} km)`;
    } else {
      bT = 1800 + distanceKm * 1.2; cT = 5500 + distanceKm * 3; lT = 12000 + distanceKm * 6.5;
      bN = `Feeder to railhead + Superfast 3-Tier AC / Volvo (${distanceKm} km)`;
      cN = `Flight + AC cab (${distanceKm} km)`;
      lN = `Direct flight + dedicated luxury SUV chauffeur`;
    }

    const stayB = 850 * seasonMultiplier;
    const stayC = ((2800 * rooms) / travelers) * seasonMultiplier;
    const stayL = ((9500 * rooms) / travelers) * seasonMultiplier;

    const foodB = 650 * foodVibeMult * dietMult;
    const foodC = 1600 * foodVibeMult * dietMult;
    const foodL = 4500 * foodVibeMult * dietMult;

    const sightB = 600 * activityPaceMult * activityVibeMult;
    const sightC = 1400 * activityPaceMult * activityVibeMult;
    const sightL = 3800 * activityPaceMult * activityVibeMult;

    const localB = 350 * localPaceMult * transitMult;
    const localC = ((1200 * rooms) / travelers) * localPaceMult * transitMult;
    const localL = ((3200 * rooms) / travelers) * localPaceMult * transitMult;

    function buildTier(
      name: string, tagline: string, transit: number, transitNotes: string,
      stayNightly: number, stayNotes: string, foodDaily: number, foodNotes: string,
      sightDaily: number, sightNotes: string, localDaily: number, localNotes: string, why: string
    ) {
      const stayTot = stayNightly * nights;
      const foodTot = foodDaily * effectiveActivityDays;
      const sightTot = sightDaily * effectiveActivityDays;
      const localTot = localDaily * days;
      const subtotal = transit * 2 + stayTot + foodTot + sightTot + localTot; // outbound + return
      const buffer = Math.round(subtotal * 0.1);
      const perPerson = subtotal + buffer;
      const squad = perPerson * travelers;
      return {
        name, tagline,
        total_squad_cost: roundCurr(squad), totalSquadCost: roundCurr(squad),
        per_person_cost: roundCurr(perPerson), perPersonCost: roundCurr(perPerson),
        breakdown: {
          outbound_travel: { amount: roundCurr(transit), notes: transitNotes },
          return_travel: { amount: roundCurr(transit), notes: `Return journey back to ${geoOrigin?.city || origin}` },
          accommodation: { amount: roundCurr(stayTot), notes: `${stayNotes} (${nights} nights)` },
          food_dining: { amount: roundCurr(foodTot), notes: foodNotes },
          local_transit: { amount: roundCurr(localTot), notes: localNotes },
          sightseeing_activities: { amount: roundCurr(sightTot), notes: sightNotes },
          contingency_buffer: { amount: roundCurr(buffer), notes: "10% reserve for weather, delays & permits" },
        },
        why_this_budget: why, whyThisBudget: why,
      };
    }

    const routeSummary =
      `${geoOrigin?.city || origin} → ${roadReachable ? (distanceKm > 1000 ? "Rail/Flight hub" : "Direct route") : "Flight"} → ${destName} (~${distanceKm} km${durationText ? `, ${durationText}` : ""})`;

    const deterministic = {
      budget: buildTier(
        "Backpacker / Budget Explorer",
        "Hostels, sleeper trains/buses, authentic street eats and shared transit",
        bT, bN, stayB, "Social hostels & cozy guesthouses",
        foodB, "Local dhabas, regional thalis & street food",
        sightB, "Free viewpoints, trails & essential entry tickets",
        localB, tp.includes("walk") ? "Mostly walking + public transit" : "Public buses, shared tempos & metro",
        `~${distanceKm} km ${roadReachable ? "road" : "flight"} journey from ${geoOrigin?.city || origin} to ${destName}, ${pace} pace. Budget transit, hostels, local meals & core entries.`
      ),
      comfort: buildTier(
        "Balanced / Comfort Squad",
        "3-star boutique hotels, express transit/flights, great cafes and private cabs",
        cT, cN, stayC, "Top-rated boutique hotels with breakfast",
        foodC, "Curated cafes, heritage bistros & sit-down dining",
        sightC, "Guided experiences, permits & top attraction tickets",
        localC, tp.includes("rental") ? "Self-drive rental + occasional cabs" : "Private on-demand cabs",
        `Comfort travel over ${distanceKm} km, ${pace} pace, ${seasonLabel}. Fast transit, boutique stays, renowned dining & private sightseeing.`
      ),
      luxury: buildTier(
        "Premium / Luxury Escape",
        "5-star resorts, direct flights, private chauffeur and fine dining",
        lT, lN, stayL, "5-star heritage resorts / suites with spa",
        foodL, "Chef tasting menus, fine dining & rooftop lounges",
        sightL, "VIP private guided tours & exclusive access",
        localL, "Dedicated full-day private AC SUV chauffeur",
        `Premium estimate for ${travelers} traveler(s). Direct transit, 5-star suites in ${destName}, gourmet dining & private chauffeur.`
      ),
    };

    // 6. AI-FIRST: hand the enriched facts to Mochi; deterministic is the fallback.
    const aiPrompt = `You are the Mochi Travel Budget Intelligence Engine for WanderWith.
Return a REALISTIC, itemized 3-tier budget as STRICT JSON. Use the verified facts below —
do not contradict the real distance or currency.

VERIFIED FACTS
- Route: ${originName} → ${destName}
- Real distance: ${distanceKm} km (${roadReachable ? "road-reachable" : "requires flight"})${durationText ? `, ~${durationText}` : ""}
- Trip type: ${isDomestic ? "Domestic" : "International"}
- Duration: ${days} days / ${nights} nights (effective activity days after arrival/departure: ${effectiveActivityDays.toFixed(1)})
- Travelers: ${travelers}${squadType ? ` (${squadType})` : ""}, rooms needed: ${rooms}
- Currency: ${currency} (1 INR = ${rate} ${currency}${fxLive ? ", live rate" : ""})
- Season: ${seasonLabel}
- Pace: ${pace} | Transport: ${transportPreference} | Vibe: ${vibe}
- Dietary: ${dietaryNeeds}${interests?.length ? ` | Interests: ${interests.join(", ")}` : ""}
- Arrival day 1: ${arrivalTime} | Departure last day: ${departureTime}
- Budget mode: ${budgetMode}

REQUIREMENTS
- Costs must scale with the REAL distance, season, pace, transport choice and vibe above.
- Include outbound + return travel, accommodation (${nights} nights), food, local transit,
  sightseeing/activities and a ~10% contingency buffer.
- All amounts in ${currency}. Provide per_person_cost AND total_squad_cost (x${travelers}).

Return ONLY this JSON:
{
  "tiers": {
    "budget":  {"name":"Backpacker / Budget Explorer","tagline":"...","per_person_cost":0,"total_squad_cost":0,"breakdown":{"outbound_travel":{"amount":0,"notes":"..."},"return_travel":{"amount":0,"notes":"..."},"accommodation":{"amount":0,"notes":"..."},"food_dining":{"amount":0,"notes":"..."},"local_transit":{"amount":0,"notes":"..."},"sightseeing_activities":{"amount":0,"notes":"..."},"contingency_buffer":{"amount":0,"notes":"..."}},"why_this_budget":"1-2 sentences"},
    "comfort": {"name":"Balanced / Comfort Squad","tagline":"...","per_person_cost":0,"total_squad_cost":0,"breakdown":{"outbound_travel":{"amount":0,"notes":"..."},"return_travel":{"amount":0,"notes":"..."},"accommodation":{"amount":0,"notes":"..."},"food_dining":{"amount":0,"notes":"..."},"local_transit":{"amount":0,"notes":"..."},"sightseeing_activities":{"amount":0,"notes":"..."},"contingency_buffer":{"amount":0,"notes":"..."}},"why_this_budget":"1-2 sentences"},
    "luxury":  {"name":"Premium / Luxury Escape","tagline":"...","per_person_cost":0,"total_squad_cost":0,"breakdown":{"outbound_travel":{"amount":0,"notes":"..."},"return_travel":{"amount":0,"notes":"..."},"accommodation":{"amount":0,"notes":"..."},"food_dining":{"amount":0,"notes":"..."},"local_transit":{"amount":0,"notes":"..."},"sightseeing_activities":{"amount":0,"notes":"..."},"contingency_buffer":{"amount":0,"notes":"..."}},"why_this_budget":"1-2 sentences"}
  }
}`;

    const ai = await tryMochiBudget(req.headers.get("Authorization"), aiPrompt);
    const tiers = ai?.tiers && ai.tiers.comfort ? ai.tiers : deterministic;
    const source = ai?.tiers && ai.tiers.comfort ? "ai" : "deterministic";

    // Confidence reflects how much of the input was real vs estimated.
    const confidence =
      (geoOrigin && geoDest ? 0.4 : 0.1) +
      (roadReachable || !isDomestic ? 0.25 : 0.15) +
      (fxLive ? 0.2 : 0.1) +
      (source === "ai" ? 0.15 : 0.1);

    return NextResponse.json({
      currency,
      origin: originName,
      destination: destName,
      durationDays: days, duration_days: days,
      travelerCount: travelers, traveler_count: travelers,
      seasonContext: seasonLabel, season_context: seasonLabel,
      journeyRouteSummary: routeSummary, journey_route_summary: routeSummary,
      distanceKm, distance_km: distanceKm,
      durationText, duration_text: durationText,
      fxLive, source,
      confidence: Math.min(1, Math.round(confidence * 100) / 100),
      tiers,
    });
  } catch (err) {
    console.error("Budget calculation error:", err);
    return NextResponse.json(
      { error: "Failed to calculate dynamic budget", detail: String(err) },
      { status: 500 }
    );
  }
}
