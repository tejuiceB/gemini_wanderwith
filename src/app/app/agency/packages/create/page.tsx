"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, Plus, X, Minus, Sparkles, Loader2, Check,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { getBestScenicCoverPhoto } from "@/lib/scenicPhotos";
import { useAuth } from "@/lib/auth/AuthContext";

/**
 * Host Commercial Tour.
 *
 * Parity with Flutter's create_agency_package_screen.dart: the same four
 * steps, the same option lists and defaults, and — critically — the same
 * commercial metadata is persisted, so a published package survives a reload.
 */

// create_agency_package_screen.dart:102-110
const CATEGORIES = [
  "Trekking & Expeditions",
  "Luxury Getaways",
  "Road Trips & 4x4",
  "Wildlife & Safari",
  "Cultural & Heritage",
  "Honeymoon & Romantic",
  "Weekend Getaways",
];

// :112-117 — stored as the first word only, matching Flutter.
const DIFFICULTIES: Array<{ value: string; label: string }> = [
  { value: "Easy", label: "Easy (Family Friendly)" },
  { value: "Moderate", label: "Moderate (General Fitness)" },
  { value: "Challenging", label: "Challenging (Active Trekkers)" },
  { value: "Strenuous", label: "Strenuous (High Altitude)" },
];

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "THB", "SGD", "JPY", "AUD", "CAD"];

// :62-79
const AVAILABLE_INCLUSIONS = [
  "3-Star / Boutique Hotel Stays",
  "Luxury Swiss Tents / Camps",
  "4x4 SUV / AC Tempo Transfers",
  "Daily Breakfast & Dinner",
  "Certified Mountain Guide / Leader",
  "Inner Line Permits & Entry Passes",
  "First Aid & Oxygen Backup",
  "Bonfire & Evening Music",
];
const DEFAULT_INCLUSIONS = AVAILABLE_INCLUSIONS.filter(
  (i) => i !== "Luxury Swiss Tents / Camps" && i !== "Bonfire & Evening Music",
);

// :81-93
const AVAILABLE_EXCLUSIONS = [
  "Flights / Trains to Starting Hub",
  "Personal Lunch & Extra Snacks",
  "Personal Trekking Gear / Rent",
  "Porter / Mule Charges",
  "Driver & Guide Tips",
  "Personal Travel Insurance",
];
const DEFAULT_EXCLUSIONS = [
  "Flights / Trains to Starting Hub",
  "Personal Lunch & Extra Snacks",
  "Driver & Guide Tips",
];

const CURRENCY_SYMBOL: Record<string, string> = {
  INR: "₹", USD: "$", EUR: "€", GBP: "£", AED: "AED",
  THB: "฿", SGD: "S$", JPY: "¥", AUD: "A$", CAD: "C$",
};

interface Batch {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  seats: number;
}

interface Brochure {
  brochure_title?: string;
  marketing_tagline?: string;
  tour_overview?: string;
  highlights?: string[];
  accommodations_summary?: string;
  physical_rating_notes?: string;
}

function isoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export default function CreatePackagePage() {
  const router = useRouter();
  const { profile } = useAuth();

  const [step, setStep] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");

  // Step 1 — basics (Flutter defaults, :35-46)
  const [title, setTitle] = useState("");
  const [route, setRoute] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [difficulty, setDifficulty] = useState("Moderate");
  const [durationDays, setDurationDays] = useState(7);

  // Step 2 — batches (:50-59)
  const [batches, setBatches] = useState<Batch[]>([
    {
      id: "batch_1",
      name: "Batch 1 (October Departure)",
      startDate: isoDate(14),
      endDate: isoDate(21),
      seats: 14,
    },
  ]);

  // Step 3 — pricing & inclusions
  const [price, setPrice] = useState("28500");
  const [currency, setCurrency] = useState("INR");
  const [advanceDepositPct, setAdvanceDepositPct] = useState(30);
  const [inclusions, setInclusions] = useState<string[]>(DEFAULT_INCLUSIONS);
  const [exclusions, setExclusions] = useState<string[]>(DEFAULT_EXCLUSIONS);
  const [customInclusion, setCustomInclusion] = useState("");
  const [customExclusion, setCustomExclusion] = useState("");

  // Step 4 — AI brochure
  const [brochure, setBrochure] = useState<Brochure | null>(null);
  const [brochureLoading, setBrochureLoading] = useState(false);

  const symbol = CURRENCY_SYMBOL[currency] ?? currency;
  const priceValue = parseFloat(price) || 0;
  const totalSteps = 4;

  function toggle(list: string[], setList: (v: string[]) => void, value: string) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  function addBatch() {
    setBatches([
      ...batches,
      {
        id: `batch_${batches.length + 1}`,
        name: `Batch ${batches.length + 1}`,
        startDate: isoDate(30 + batches.length * 14),
        endDate: isoDate(37 + batches.length * 14),
        seats: 14,
      },
    ]);
  }

  function updateBatch(i: number, patch: Partial<Batch>) {
    setBatches(batches.map((b, idx) => (idx === i ? { ...b, ...patch } : b)));
  }

  async function generateBrochure() {
    if (!title.trim() || !route.trim()) {
      setError("Please fill in Package Title and Route first.");
      return;
    }
    setError("");
    setBrochureLoading(true);
    try {
      // Mirrors AiTravelAgentService.generateAgencyBrochure.
      const raw = await api.aiGenerate(
        "You are an expert Luxury & Adventure Tour Copywriter for a registered " +
        "Travel Agency hosting tours on WanderWith. Write a high-converting " +
        "commercial brochure for this package.\n\n" +
        `Package: ${title.trim()}\n` +
        `Route: ${route.trim()}\n` +
        `Duration: ${durationDays} days\n` +
        `Category: ${category}\n` +
        `Difficulty: ${difficulty}\n` +
        `Price per person: ${symbol} ${priceValue}\n` +
        `Inclusions: ${inclusions.join(", ")}\n` +
        `Exclusions: ${exclusions.join(", ")}\n` +
        "Notes: Standard luxury hospitality and licensed mountain guides.\n\n" +
        "Return ONLY a JSON object with keys: brochure_title, marketing_tagline, " +
        "tour_overview, highlights (array of 4 strings), accommodations_summary, " +
        "physical_rating_notes.",
        { response_format: "json_object" },
      );
      let text = raw.trim();
      if (text.startsWith("```json")) text = text.slice(7);
      else if (text.startsWith("```")) text = text.slice(3);
      if (text.endsWith("```")) text = text.slice(0, -3);
      setBrochure(JSON.parse(text.trim()) as Brochure);
    } catch {
      setError("The AI brochure could not be generated. You can still publish without it.");
    } finally {
      setBrochureLoading(false);
    }
  }

  function next() {
    setError("");
    if (step === 0 && (!title.trim() || !route.trim())) {
      setError("Please fill in Package Title and Route.");
      return;
    }
    if (step === 1 && !batches.some((b) => b.startDate)) {
      setError("Please add at least one departure batch.");
      return;
    }
    if (step === 2 && !brochure && !brochureLoading) {
      // Flutter auto-fires generation when entering the review step.
      void generateBrochure();
    }
    if (step < totalSteps - 1) setStep(step + 1);
    else void publish();
  }

  async function publish() {
    if (publishing) return;
    setPublishing(true);
    setError("");
    try {
      const scheduled = batches.filter((b) => b.startDate);
      const first = scheduled[0];
      const coverImageUrl = await getBestScenicCoverPhoto(route.trim());

      const pkg = await api.createPackage({
        title: title.trim(),
        route: route.trim(),
        startDate: first?.startDate,
        endDate: first?.endDate || first?.startDate,
        price: priceValue,
        currency,
        category,
        difficulty,
        durationDays,
        advanceDepositPct,
        coverImageUrl: coverImageUrl || undefined,
        inclusions,
        exclusions,
        batches: scheduled.map((b) => ({
          id: b.id,
          name: b.name,
          startDate: b.startDate,
          endDate: b.endDate || b.startDate,
          seats: b.seats,
        })),
        brochure: brochure as Record<string, unknown> | null,
        agencyName: profile?.agencyName ?? profile?.displayName ?? null,
      });

      router.push(`/app/agency/packages/${pkg.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish package");
      setPublishing(false);
    }
  }

  const stepper = (
    value: number,
    set: (n: number) => void,
    min: number,
    max: number,
    suffix: string,
  ) => (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => set(Math.max(min, value - 1))}
        className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
        disabled={value <= min}
        aria-label="Decrease"
      >
        <Minus size={16} />
      </button>
      <span className="text-sm font-semibold text-slate-900 min-w-[9rem] text-center">
        {value} {suffix}
      </span>
      <button
        type="button"
        onClick={() => set(Math.min(max, value + 1))}
        className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
        disabled={value >= max}
        aria-label="Increase"
      >
        <Plus size={16} />
      </button>
    </div>
  );

  const chip = (
    label: string,
    active: boolean,
    onClick: () => void,
    tone: "green" | "red",
  ) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
        active
          ? tone === "green"
            ? "bg-green-50 border-green-200 text-green-700"
            : "bg-red-50 border-red-200 text-red-700"
          : "bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300"
      }`}
    >
      {active && <Check size={12} />}
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex items-start justify-center px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="flex gap-1.5 mb-8">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? "bg-slate-900" : "bg-slate-200"}`}
            />
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-8">
          <div className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-4">
            Agency Only
          </div>

          {error && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* ── Step 1 ── */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 font-serif">
                  Package Basics &amp; Route 🏔️
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Create a commercial tour package for travelers on WanderWith.
                </p>
              </div>

              <div>
                <label htmlFor="pkg-title" className="block text-xs font-bold tracking-wide text-slate-500 mb-1.5">
                  PACKAGE TITLE
                </label>
                <input
                  id="pkg-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 7-Day Spiti Valley 4x4 High-Altitude Safari"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>

              <div>
                <label htmlFor="pkg-route" className="block text-xs font-bold tracking-wide text-slate-500 mb-1.5">
                  PRIMARY ROUTE
                </label>
                <input
                  id="pkg-route"
                  type="text"
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  placeholder="e.g. Shimla – Reckong Peo – Kaza – Chandratal – Manali"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pkg-category" className="block text-xs font-bold tracking-wide text-slate-500 mb-1.5">
                    CATEGORY
                  </label>
                  <select
                    id="pkg-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pkg-difficulty" className="block text-xs font-bold tracking-wide text-slate-500 mb-1.5">
                    DIFFICULTY
                  </label>
                  <select
                    id="pkg-difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold tracking-wide text-slate-500 mb-2">
                  TOUR DURATION
                </span>
                {stepper(
                  durationDays,
                  setDurationDays,
                  1,
                  30,
                  `Days (${Math.max(durationDays - 1, 0)} Nights)`,
                )}
              </div>
            </div>
          )}

          {/* ── Step 2 ── */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 font-serif">
                    Departure Batches 🗓️
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Customize dates, seat capacity, and batch labels.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addBatch}
                  className="shrink-0 inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  <Plus size={14} /> Add Batch
                </button>
              </div>

              <div className="space-y-4">
                {batches.map((batch, i) => (
                  <div key={batch.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={batch.name}
                        onChange={(e) => updateBatch(i, { name: e.target.value })}
                        aria-label={`Batch ${i + 1} name`}
                        className="flex-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none"
                      />
                      {batches.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setBatches(batches.filter((_, idx) => idx !== i))}
                          className="p-2 text-slate-400 hover:text-red-500"
                          aria-label={`Remove batch ${i + 1}`}
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs text-slate-500 mb-1" htmlFor={`b-start-${i}`}>Start</label>
                        <input
                          id={`b-start-${i}`}
                          type="date"
                          value={batch.startDate}
                          onChange={(e) => updateBatch(i, { startDate: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 mb-1" htmlFor={`b-end-${i}`}>End</label>
                        <input
                          id={`b-end-${i}`}
                          type="date"
                          value={batch.endDate}
                          onChange={(e) => updateBatch(i, { endDate: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 mb-1" htmlFor={`b-seats-${i}`}>Seats</label>
                        <input
                          id={`b-seats-${i}`}
                          type="number"
                          min={1}
                          max={100}
                          value={batch.seats}
                          onChange={(e) =>
                            updateBatch(i, {
                              seats: Math.max(1, Math.min(100, parseInt(e.target.value) || 1)),
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Step 3 ── */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 font-serif">
                  Pricing &amp; Inclusions 💰
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Set the seat price, deposit and what travellers get.
                </p>
              </div>

              <div>
                <span className="block text-xs font-bold tracking-wide text-slate-500 mb-2">
                  COMMERCIAL PRICE PER TRAVELER
                </span>
                <div className="flex gap-3">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    aria-label="Package currency"
                    className="px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="28500"
                    aria-label="Price per traveller"
                    className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-xs font-bold tracking-wide text-slate-500">
                    ADVANCE BOOKING DEPOSIT
                  </span>
                  <span className="text-xs font-semibold text-slate-900">
                    {symbol} {Math.round((priceValue * advanceDepositPct) / 100).toLocaleString()} / seat
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={10}
                  value={advanceDepositPct}
                  onChange={(e) => setAdvanceDepositPct(parseInt(e.target.value))}
                  aria-label="Advance deposit percentage"
                  className="w-full accent-slate-900"
                />
                <p className="text-xs text-slate-500 mt-1">{advanceDepositPct}% to reserve seat</p>
              </div>

              <div>
                <span className="block text-xs font-bold tracking-wide text-slate-500 mb-2">
                  WHAT IS INCLUDED
                </span>
                <div className="flex flex-wrap gap-2 mb-3">
                  {AVAILABLE_INCLUSIONS.map((inc) =>
                    chip(inc, inclusions.includes(inc), () => toggle(inclusions, setInclusions, inc), "green"),
                  )}
                  {inclusions
                    .filter((i) => !AVAILABLE_INCLUSIONS.includes(i))
                    .map((inc) => chip(inc, true, () => toggle(inclusions, setInclusions, inc), "green"))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customInclusion}
                    onChange={(e) => setCustomInclusion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && customInclusion.trim()) {
                        e.preventDefault();
                        setInclusions([...inclusions, customInclusion.trim()]);
                        setCustomInclusion("");
                      }
                    }}
                    placeholder="e.g. GoPro 4K Drone Footage"
                    aria-label="Add custom inclusion"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customInclusion.trim()) return;
                      setInclusions([...inclusions, customInclusion.trim()]);
                      setCustomInclusion("");
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 text-sm font-medium hover:bg-slate-200"
                  >
                    Add Custom
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold tracking-wide text-slate-500 mb-2">
                  WHAT IS EXCLUDED
                </span>
                <div className="flex flex-wrap gap-2 mb-3">
                  {AVAILABLE_EXCLUSIONS.map((exc) =>
                    chip(exc, exclusions.includes(exc), () => toggle(exclusions, setExclusions, exc), "red"),
                  )}
                  {exclusions
                    .filter((e) => !AVAILABLE_EXCLUSIONS.includes(e))
                    .map((exc) => chip(exc, true, () => toggle(exclusions, setExclusions, exc), "red"))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customExclusion}
                    onChange={(e) => setCustomExclusion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && customExclusion.trim()) {
                        e.preventDefault();
                        setExclusions([...exclusions, customExclusion.trim()]);
                        setCustomExclusion("");
                      }
                    }}
                    placeholder="e.g. Personal Porter / Mule"
                    aria-label="Add custom exclusion"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customExclusion.trim()) return;
                      setExclusions([...exclusions, customExclusion.trim()]);
                      setCustomExclusion("");
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 text-sm font-medium hover:bg-slate-200"
                  >
                    Add Custom
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 4 ── */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 font-serif">
                    AI Tour Brochure 📜
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Review the commercial brochure crafted by AI.
                  </p>
                </div>
                {brochure && !brochureLoading && (
                  <button
                    type="button"
                    onClick={generateBrochure}
                    className="shrink-0 inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    <Sparkles size={14} /> Regenerate
                  </button>
                )}
              </div>

              {brochureLoading && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                  <Loader2 size={22} className="mx-auto animate-spin text-slate-400" />
                  <p className="text-sm text-slate-500 mt-3">
                    AI is writing your marketing brochure &amp; tour overview...
                  </p>
                </div>
              )}

              {!brochureLoading && !brochure && (
                <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                  <p className="text-base font-semibold text-slate-900">
                    Generate Tour Marketing Brochure
                  </p>
                  <p className="text-sm text-slate-500 mt-1 mb-4">
                    Let AI craft high-converting tour overviews, day-wise itineraries, and stay highlights.
                  </p>
                  <button
                    type="button"
                    onClick={generateBrochure}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                  >
                    <Sparkles size={15} /> Generate Brochure
                  </button>
                </div>
              )}

              {!brochureLoading && brochure && (
                <div className="rounded-xl border border-slate-200 p-5 space-y-3">
                  {brochure.marketing_tagline && (
                    <p className="text-sm font-semibold text-blue-700">{brochure.marketing_tagline}</p>
                  )}
                  {brochure.tour_overview && (
                    <p className="text-sm text-slate-600 leading-relaxed">{brochure.tour_overview}</p>
                  )}
                  {!!brochure.highlights?.length && (
                    <ul className="space-y-1.5 pt-1">
                      {brochure.highlights.map((h) => (
                        <li key={h} className="flex gap-2 text-sm text-slate-600">
                          <Check size={15} className="shrink-0 mt-0.5 text-green-600" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Package</span>
                  <span className="font-medium text-slate-900 text-right">{title || "—"}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Route</span>
                  <span className="font-medium text-slate-900 text-right">{route || "—"}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Category</span>
                  <span className="font-medium text-slate-900 text-right">{category} · {difficulty}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Duration</span>
                  <span className="font-medium text-slate-900">{durationDays} Days</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Price</span>
                  <span className="font-medium text-slate-900">
                    {symbol} {priceValue.toLocaleString()} / person
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Deposit</span>
                  <span className="font-medium text-slate-900">{advanceDepositPct}%</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Batches</span>
                  <span className="font-medium text-slate-900 text-right">
                    {batches.filter((b) => b.startDate).length} scheduled ·{" "}
                    {batches.reduce((s, b) => s + b.seats, 0)} seats
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Inclusions</span>
                  <span className="font-medium text-slate-900">{inclusions.length} items</span>
                </div>
              </div>
            </div>
          )}

          {/* ── Nav ── */}
          <div className="flex items-center justify-between gap-3 mt-8 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={() => (step === 0 ? router.back() : setStep(step - 1))}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <ArrowLeft size={15} /> Back
            </button>
            <button
              type="button"
              onClick={next}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
            >
              {publishing ? (
                <>
                  <Loader2 size={15} className="animate-spin" /> Publishing…
                </>
              ) : step === totalSteps - 1 ? (
                <>Publish Tour Package 🚀</>
              ) : (
                <>
                  Continue <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
