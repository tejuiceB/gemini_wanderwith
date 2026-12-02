export interface TripInput {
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

export interface DemoActivity {
  id: string;
  title: string;
  category: string;
  time: string;
  durationMinutes: number;
  estimatedCost: number;
  completed: boolean;
  insight: string;
}

export interface DemoDay {
  day: number;
  date: string;
  theme: string;
  summary: string;
  activities: DemoActivity[];
}

export interface DemoExpense {
  id: string;
  title: string;
  amount: number;
  paidBy: string;
  date: string;
}

export interface DemoTrip {
  id: string;
  name: string;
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
  createdAt: string;
  aiMode: "gemini" | "demo";
  aiNote: string;
  days: DemoDay[];
  expenses: DemoExpense[];
  pollVotes: Record<string, string>;
}

export interface GeneratedPlan {
  days: DemoDay[];
  mode: "gemini" | "demo";
  note: string;
}

const STORAGE_KEY = "wanderwith-prototype-trips-v1";

const DAY_THEMES = [
  "Get your bearings",
  "Culture, color & local life",
  "A slower, scenic day",
  "A taste of the outdoors",
  "Neighborhoods beyond the postcard",
  "A little adventure",
  "The perfect last day",
];

const INTEREST_ACTIVITIES: Record<string, string[]> = {
  food: ["Try a local market and regional specialties", "Follow a self-guided street-food trail"],
  culture: ["Explore a local heritage or arts district", "Visit a museum or cultural landmark"],
  nature: ["Take a restorative walk through a nearby green space", "Find a scenic viewpoint at golden hour"],
  adventure: ["Choose an active outdoor experience", "Set aside time for a guided local adventure"],
  history: ["Discover the stories behind the historic center", "Visit a landmark and its surrounding quarter"],
  shopping: ["Browse independent shops and a local market", "Explore a craft or design neighborhood"],
  relaxation: ["Leave room for a slow morning and a long café stop", "Take an unhurried break at a peaceful local spot"],
  nightlife: ["Explore an evening food and music district", "Find a relaxed spot for a local night out"],
};

function readTrips(): DemoTrip[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Saved trip data is unreadable. Clear this browser's WanderWith prototype data to continue.");
  }
  return parsed as DemoTrip[];
}

function writeTrips(trips: DemoTrip[]): void {
  if (typeof window === "undefined") {
    throw new Error("Trips can only be saved in a browser.");
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
}

function makeId(): string {
  return crypto.randomUUID();
}

function dateForDay(startDate: string, offset: number): string {
  const date = new Date(`${startDate}T12:00:00`);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function money(value: number): number {
  return Math.max(0, Math.round(value));
}

function buildPersonalizedFallback(input: TripInput): DemoDay[] {
  const days = Math.min(10, Math.max(1, Math.round(input.durationDays)));
  const destination = input.destination.trim();
  const perDayBudget = Math.max(0, input.budgetPerPerson) / days;
  const interestList = input.interests.length ? input.interests : ["Culture"];
  const stopCount = input.pace === "Relaxed" ? 4 : input.pace === "Full days" ? 6 : 5;

  return Array.from({ length: days }, (_, dayIndex) => {
    const theme = DAY_THEMES[dayIndex % DAY_THEMES.length];
    const selectedInterest = interestList[dayIndex % interestList.length].toLowerCase();
    const themedIdeas = INTEREST_ACTIVITIES[selectedInterest] ?? INTEREST_ACTIVITIES.culture;
    const startTime = /early|morning/i.test(input.notes) ? "10:00" : "09:00";
    const schedule = [
      { time: startTime, title: `Breakfast near your stay in ${destination}`, category: "Food", share: 0.12 },
      { time: "10:30", title: `Explore ${destination}'s local highlights`, category: "Explore", share: 0.18 },
      { time: "13:00", title: `Lunch with ${input.dietaryNeeds || "local"} options`, category: "Food", share: 0.2 },
      { time: "15:00", title: themedIdeas[0], category: selectedInterest, share: 0.2 },
      { time: "17:30", title: themedIdeas[1], category: selectedInterest, share: 0.12 },
      { time: "19:30", title: `Dinner and an easy evening in ${destination}`, category: "Food", share: 0.18 },
    ];
    const daySchedule = schedule.slice(0, stopCount);
    return {
      day: dayIndex + 1,
      date: dateForDay(input.startDate, dayIndex),
      theme,
      summary: `${theme} in ${destination}, shaped for ${input.travelStyle.toLowerCase()} and a ${input.pace.toLowerCase()} pace.`,
      activities: daySchedule.map((activity) => ({
        id: makeId(),
        title: activity.title,
        category: activity.category,
        time: activity.time,
        durationMinutes: activity.category === "Food" ? 75 : 90,
        estimatedCost: money(perDayBudget * activity.share),
        completed: false,
        insight: input.notes.trim()
          ? `Traveler note considered: ${input.notes.trim()}`
          : "Planning estimate only. Confirm local opening hours, availability and prices before you go.",
      })),
    };
  });
}

export async function generatePersonalizedPlan(input: TripInput): Promise<GeneratedPlan> {
  try {
    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "itinerary", input }),
    });

    if (response.ok) {
      const result = await response.json();
      if (result.mode === "gemini" && Array.isArray(result.days) && result.days.length > 0) {
        const days = normalizeGeneratedDays(result.days, input);
        if (days.length === Math.min(10, Math.max(1, Math.round(input.durationDays))) && days.every((day) => day.activities.length > 0)) {
          return { days, mode: "gemini", note: "Plan generated with Gemini." };
        }
        return {
          days: buildPersonalizedFallback(input),
          mode: "demo",
          note: "Gemini returned an incomplete plan. A personalized demo plan is ready instead.",
        };
      }
      if (result.mode === "fallback") {
        return {
          days: buildPersonalizedFallback(input),
          mode: "demo",
          note: result.reason || "Gemini is unavailable; this plan is tailored to your trip details.",
        };
      }
      throw new Error("Gemini returned a plan in an unexpected format.");
    }

    let reason = `Gemini request failed (${response.status}).`;
    try {
      const result = await response.json();
      if (typeof result.error === "string") reason = result.error;
    } catch {
      // Keep the explicit HTTP status when the server does not return JSON.
    }
    return {
      days: buildPersonalizedFallback(input),
      mode: "demo",
      note: `${reason} A plan based on your trip details is ready in demo mode.`,
    };
  } catch {
    return {
      days: buildPersonalizedFallback(input),
      mode: "demo",
      note: "Gemini could not be reached. A plan based on your trip details is ready in demo mode.",
    };
  }
}

function normalizeGeneratedDays(values: unknown[], input: TripInput): DemoDay[] {
  const parsed = values.slice(0, Math.min(10, Math.max(1, input.durationDays))).map((value, index): DemoDay => {
    const day = value && typeof value === "object" ? value as Partial<DemoDay> : {};
    const activities = Array.isArray(day.activities) ? day.activities : [];
    return {
      day: Number(day.day) || index + 1,
      date: typeof day.date === "string" ? day.date : dateForDay(input.startDate, index),
      theme: typeof day.theme === "string" ? day.theme : `Day ${index + 1} in ${input.destination}`,
      summary: typeof day.summary === "string" ? day.summary : `Personalized ideas for ${input.destination}.`,
      activities: activities.slice(0, 8).map((value, activityIndex) => {
        const activity = value && typeof value === "object" ? value as Partial<DemoActivity> : {};
        return {
          id: typeof activity.id === "string" ? activity.id : `day-${index + 1}-activity-${activityIndex + 1}`,
          title: typeof activity.title === "string" && activity.title.trim() ? activity.title : `Explore ${input.destination}`,
          category: typeof activity.category === "string" ? activity.category : "Explore",
          time: typeof activity.time === "string" ? activity.time : "10:00",
          durationMinutes: Number(activity.durationMinutes) || 90,
          estimatedCost: Math.max(0, Number(activity.estimatedCost) || 0),
          completed: Boolean(activity.completed),
          insight: typeof activity.insight === "string" ? activity.insight : "Confirm local hours and prices before you go.",
        };
      }),
    };
  });
  return parsed;
}

export async function askMochi(prompt: string, trip?: DemoTrip): Promise<{ text: string; mode: "gemini" | "demo" }> {
  const trimmedPrompt = prompt.trim();
  if (!trimmedPrompt) throw new Error("Enter a question for Mochi.");
  try {
    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "chat",
        prompt: trimmedPrompt,
        context: trip ? {
          destination: trip.destination,
          days: trip.durationDays,
          groupSize: trip.groupSize,
          budgetPerPerson: trip.budgetPerPerson,
          currency: trip.currency,
          travelStyle: trip.travelStyle,
          pace: trip.pace,
          interests: trip.interests,
        } : undefined,
      }),
    });
    const result = await response.json();
    if (response.ok && result.mode === "gemini" && typeof result.text === "string" && result.text.trim()) {
      return { text: result.text, mode: "gemini" };
    }
    return { text: buildChatFallback(trimmedPrompt, trip), mode: "demo" };
  } catch {
    return { text: buildChatFallback(trimmedPrompt, trip), mode: "demo" };
  }
}

function buildChatFallback(prompt: string, trip?: DemoTrip): string {
  const question = prompt.toLowerCase();
  const destination = trip?.destination || prompt.match(/\b(?:to|in|around)\s+([a-z][\w-]+(?:\s+[a-z][\w-]+){0,2})/i)?.[1] || "your destination";
  const budgetLine = trip
    ? `Your current target is ${trip.currency} ${trip.budgetPerPerson.toLocaleString()} per person for ${trip.durationDays} days.`
    : "Share your destination, trip length and budget to make the advice more specific.";

  if (/budget|cheap|cost|save|expense/.test(question)) {
    return `For ${destination}, start by protecting your must-do experience and trim flexible costs around it: choose one paid highlight per day, group nearby stops, and keep a small buffer for local transport. ${budgetLine} These are planning suggestions, not live prices.`;
  }
  if (/food|eat|restaurant|diet|vegan|vegetarian|halal/.test(question)) {
    return `I’d shape the food plan for ${destination} around your dietary needs and the neighborhoods you’re already visiting, rather than adding long detours. Tell me any allergies or cuisines to avoid and I’ll factor them into the itinerary. Confirm ingredients directly with the venue. ${budgetLine}`;
  }
  if (/pack|weather|rain|clothes|bag/.test(question)) {
    return `For ${destination}, pack around your planned activities first: comfortable walking shoes, a light layer, everyday essentials and any medication you need. Check the local forecast close to departure; I don’t have live weather in this prototype. ${trip?.notes ? `Your note “${trip.notes}” should guide any special items.` : ""}`;
  }
  if (/access|wheelchair|mobility|child|kid|family/.test(question)) {
    return `For ${destination}, keep transfer times generous and confirm step-free access, restrooms and family facilities directly with each venue. I can help adjust the pacing around a specific mobility or family need; this prototype does not verify accessibility in real time. ${budgetLine}`;
  }
  return `I can help shape your ${destination} trip around your group’s interests, pace and constraints. A good next step is to pick one anchor activity, cluster nearby stops around it, then leave some breathing room. ${budgetLine} Tell me what you’d like to change and I’ll suggest a focused adjustment.`;
}

export function getDemoTrips(): DemoTrip[] {
  return readTrips().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getDemoTrip(id: string): DemoTrip | undefined {
  return readTrips().find((trip) => trip.id === id);
}

export function saveDemoTrip(input: TripInput, plan: GeneratedPlan): DemoTrip {
  const trip: DemoTrip = {
    id: makeId(),
    name: `${input.destination.trim()} getaway`,
    destination: input.destination.trim(),
    startDate: input.startDate,
    durationDays: Math.min(10, Math.max(1, Math.round(input.durationDays))),
    groupSize: Math.min(20, Math.max(1, Math.round(input.groupSize))),
    budgetPerPerson: Math.max(0, input.budgetPerPerson),
    currency: input.currency,
    travelStyle: input.travelStyle,
    pace: input.pace,
    interests: input.interests,
    dietaryNeeds: input.dietaryNeeds,
    notes: input.notes,
    createdAt: new Date().toISOString(),
    aiMode: plan.mode,
    aiNote: plan.note,
    days: plan.days,
    expenses: [],
    pollVotes: {},
  };
  writeTrips([trip, ...readTrips()]);
  return trip;
}

export function updateDemoTrip(id: string, update: (trip: DemoTrip) => DemoTrip): DemoTrip {
  const trips = readTrips();
  const index = trips.findIndex((trip) => trip.id === id);
  if (index < 0) throw new Error("This trip is no longer saved on this device.");
  const updated = update(trips[index]);
  trips[index] = updated;
  writeTrips(trips);
  return updated;
}

export function deleteDemoTrip(id: string): void {
  const trips = readTrips();
  writeTrips(trips.filter((trip) => trip.id !== id));
}

export const currencySymbols: Record<string, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  CAD: "CA$",
  AUD: "A$",
  SGD: "S$",
};
