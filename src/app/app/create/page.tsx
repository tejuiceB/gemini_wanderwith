"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Sparkles } from "lucide-react";
import { generatePersonalizedPlan, saveDemoTrip, type GeneratedPlan, type TripInput } from "@/lib/demo";

const INTERESTS = ["Food", "Culture", "Nature", "Adventure", "History", "Shopping", "Relaxation", "Nightlife"];
const CURRENCIES = ["INR", "USD", "EUR", "GBP", "CAD", "AUD", "SGD"];
const AGENT_STEPS = [
  "Understanding your group and travel style",
  "Balancing your budget and daily pace",
  "Building a day-by-day trip plan",
];

function getDefaultDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  return date.toISOString().slice(0, 10);
}

export default function CreateTripPage() {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState(getDefaultDate);
  const [durationDays, setDurationDays] = useState(4);
  const [groupSize, setGroupSize] = useState(2);
  const [budgetPerPerson, setBudgetPerPerson] = useState(25000);
  const [currency, setCurrency] = useState("INR");
  const [travelStyle, setTravelStyle] = useState("Balanced explorer");
  const [pace, setPace] = useState("Balanced");
  const [interests, setInterests] = useState<string[]>(["Food", "Culture"]);
  const [dietaryNeeds, setDietaryNeeds] = useState("");
  const [notes, setNotes] = useState("");
  const [plan, setPlan] = useState<GeneratedPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [agentStep, setAgentStep] = useState(0);
  const [error, setError] = useState("");

  function toggleInterest(value: string) {
    setInterests((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
    setPlan(null);
  }

  async function generate() {
    if (!destination.trim()) {
      setError("Add a destination so Mochi can build a plan for your trip.");
      return;
    }
    setError("");
    setLoading(true);
    setAgentStep(0);
    setPlan(null);
    const timer = window.setInterval(() => setAgentStep((step) => Math.min(step + 1, AGENT_STEPS.length - 1)), 1800);
    const input: TripInput = {
      destination: destination.trim(),
      startDate,
      durationDays: Math.min(10, Math.max(1, durationDays)),
      groupSize: Math.min(20, Math.max(1, groupSize)),
      budgetPerPerson: Math.max(0, budgetPerPerson),
      currency,
      travelStyle,
      pace,
      interests,
      dietaryNeeds: dietaryNeeds.trim(),
      notes: notes.trim(),
    };
    try {
      setPlan(await generatePersonalizedPlan(input));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The plan couldn't be generated. Try again.");
    } finally {
      window.clearInterval(timer);
      setLoading(false);
    }
  }

  function save() {
    if (!plan) return;
    setError("");
    try {
      const trip = saveDemoTrip({
        destination: destination.trim(),
        startDate,
        durationDays: Math.min(10, Math.max(1, durationDays)),
        groupSize: Math.min(20, Math.max(1, groupSize)),
        budgetPerPerson: Math.max(0, budgetPerPerson),
        currency,
        travelStyle,
        pace,
        interests,
        dietaryNeeds: dietaryNeeds.trim(),
        notes: notes.trim(),
      }, plan);
      router.push(`/app/trips/${trip.id}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn't save this trip on your device.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8f6] px-4 py-6 pb-28 sm:px-7 lg:py-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/app" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950"><ArrowLeft size={16} /> Back to your travel board</Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <main>
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">Mochi trip builder</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Make it your kind of trip.</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Share the details that matter. Mochi will balance the group, budget and pace into a plan you can take with you.</p>
            </div>

            <div className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
              <div>
                <label htmlFor="destination" className="mb-2 block text-sm font-bold text-slate-900">Where are you headed?</label>
                <input id="destination" value={destination} onChange={(event) => { setDestination(event.target.value); setPlan(null); }} placeholder="e.g. Jaipur, India" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Start date">
                  <input type="date" value={startDate} onChange={(event) => { setStartDate(event.target.value); setPlan(null); }} className={inputClass} />
                </Field>
                <Field label="How many days?">
                  <input type="number" min={1} max={10} value={durationDays} onChange={(event) => { setDurationDays(Number(event.target.value)); setPlan(null); }} className={inputClass} />
                </Field>
                <Field label="Travelers">
                  <input type="number" min={1} max={20} value={groupSize} onChange={(event) => { setGroupSize(Number(event.target.value)); setPlan(null); }} className={inputClass} />
                </Field>
                <Field label="Budget per person">
                  <div className="flex gap-2">
                    <select value={currency} onChange={(event) => { setCurrency(event.target.value); setPlan(null); }} aria-label="Currency" className="w-24 rounded-xl border border-slate-200 bg-slate-50 px-2 text-sm text-slate-900 outline-none focus:border-emerald-500">
                      {CURRENCIES.map((code) => <option key={code}>{code}</option>)}
                    </select>
                    <input type="number" min={0} value={budgetPerPerson} onChange={(event) => { setBudgetPerPerson(Number(event.target.value)); setPlan(null); }} className={inputClass} />
                  </div>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Travel style">
                  <select value={travelStyle} onChange={(event) => { setTravelStyle(event.target.value); setPlan(null); }} className={inputClass}>
                    {["Balanced explorer", "Budget backpacker", "Culture seeker", "Food-first traveler", "Nature & adventure", "Slow and relaxed", "Family friendly"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                </Field>
                <Field label="Daily pace">
                  <select value={pace} onChange={(event) => { setPace(event.target.value); setPlan(null); }} className={inputClass}>
                    {["Relaxed", "Balanced", "Full days"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                </Field>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-bold text-slate-900">What is your group into?</legend>
                <div className="flex flex-wrap gap-2">
                  {INTERESTS.map((interest) => {
                    const selected = interests.includes(interest);
                    return <button key={interest} type="button" onClick={() => toggleInterest(interest)} aria-pressed={selected} className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${selected ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-emerald-400"}`}>{interest}</button>;
                  })}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Dietary needs (optional)">
                  <input value={dietaryNeeds} onChange={(event) => { setDietaryNeeds(event.target.value); setPlan(null); }} placeholder="Vegetarian, allergies, etc." className={inputClass} />
                </Field>
                <Field label="Anything else Mochi should know?">
                  <input value={notes} onChange={(event) => { setNotes(event.target.value); setPlan(null); }} placeholder="Accessibility, must-sees, no early starts…" className={inputClass} />
                </Field>
              </div>

              {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}

              {!plan && (
                <button type="button" onClick={generate} disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:opacity-70">
                  {loading ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}
                  {loading ? "Mochi is planning…" : "Build my trip plan"}
                </button>
              )}
            </div>

            {loading && (
              <div aria-live="polite" className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                <p className="text-sm font-bold text-emerald-950">Mochi is working through your trip</p>
                <div className="mt-4 space-y-3">
                  {AGENT_STEPS.map((step, index) => <div key={step} className="flex items-center gap-2 text-sm">
                    <span className={`grid h-5 w-5 place-items-center rounded-full ${index <= agentStep ? "bg-emerald-800 text-white" : "bg-white text-slate-400"}`}>{index < agentStep ? <Check size={12} /> : index + 1}</span>
                    <span className={index <= agentStep ? "text-emerald-950" : "text-slate-500"}>{step}</span>
                  </div>)}
                </div>
              </div>
            )}

            {plan && (
              <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
                  <div>
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800"><Sparkles size={14} /> Your itinerary preview</p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-950">{destination}</h2>
                    <p className="mt-1 text-sm text-slate-600">{durationDays} days · {groupSize} travelers · {pace.toLowerCase()} pace</p>
                  </div>
                  <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${plan.mode === "gemini" ? "bg-violet-100 text-violet-800" : "bg-amber-100 text-amber-900"}`}>{plan.mode === "gemini" ? "Gemini powered" : "Personalized demo mode"}</span>
                </div>
                <div className="space-y-4 p-5 sm:p-6">
                  <p className="text-sm leading-6 text-slate-600">{plan.note}</p>
                  {plan.days.map((day) => <div key={day.day} className="rounded-2xl bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div><p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">Day {day.day} · {day.date}</p><h3 className="mt-1 font-bold text-slate-950">{day.theme}</h3></div>
                      <span className="text-xs text-slate-500">{day.activities.length} ideas</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{day.summary}</p>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {day.activities.slice(0, 4).map((activity) => <li key={activity.id} className="flex gap-2 rounded-xl bg-white px-3 py-2 text-xs text-slate-700"><span className="font-semibold text-slate-950">{activity.time}</span><span>{activity.title}</span></li>)}
                    </ul>
                  </div>)}
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={save} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-900">Save this trip <ArrowRight size={16} /></button>
                    <button type="button" onClick={generate} className="rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50">Regenerate</button>
                  </div>
                </div>
              </section>
            )}
          </main>

          <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
            <div className="rounded-3xl bg-emerald-950 p-6 text-white">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/10"><Sparkles size={19} className="text-emerald-200" /></div>
              <h2 className="mt-4 text-lg font-bold">Meet Mochi, your trip agent</h2>
              <p className="mt-2 text-sm leading-6 text-emerald-100">Mochi turns your group&apos;s preferences into a day-by-day starting point. Review every suggestion before you go.</p>
              <Link href="/app/ai" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-emerald-200">Talk through an idea <ArrowRight size={15} /></Link>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-950">Built for a real demo</h3>
              <ul className="mt-3 space-y-2 text-sm leading-5 text-slate-600">
                <li>• Gemini can generate the itinerary when configured.</li>
                <li>• Without Gemini, your inputs still shape a useful plan.</li>
                <li>• Trips and edits are saved locally on this device.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-bold text-slate-900">{label}<span className="mt-2 block font-normal">{children}</span></label>;
}
