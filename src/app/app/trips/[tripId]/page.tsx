"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Check, Circle, MapPin, Plus, Sparkles, Users, Wallet } from "lucide-react";
import {
  currencySymbols,
  getDemoTrip,
  updateDemoTrip,
  type DemoDay,
  type DemoExpense,
  type DemoTrip,
} from "@/lib/demo";

type Tab = "overview" | "itinerary" | "budget" | "crew";
const VOTE_OPTIONS = ["Food & local flavors", "Culture & history", "Nature & outdoors", "Slow mornings"];

export default function TripDetailPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId;
  const [trip, setTrip] = useState<DemoTrip | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    try {
      const saved = getDemoTrip(tripId);
      setTrip(saved || null);
      setError(saved ? "" : "This trip isn't saved in this browser.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn't load this trip.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    const timer = window.setTimeout(reload, 0);
    return () => window.clearTimeout(timer);
  }, [reload]);

  function updateTrip(transform: (current: DemoTrip) => DemoTrip) {
    try {
      const updated = updateDemoTrip(tripId, transform);
      setTrip(updated);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn't save this change.");
    }
  }

  if (loading) {
    return <div className="min-h-[70vh] bg-[#f7f8f6] px-4 py-16 text-center text-sm text-slate-500">Loading your trip…</div>;
  }

  if (!trip) {
    return (
      <div className="min-h-[70vh] bg-[#f7f8f6] px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-950">Trip not found</h1>
        <p className="mt-2 text-sm text-slate-600">{error || "This trip is unavailable on this device."}</p>
        <Link href="/app/trips" className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white"><ArrowLeft size={15} /> Back to trips</Link>
      </div>
    );
  }

  const symbol = currencySymbols[trip.currency] || `${trip.currency} `;
  const activities = trip.days.flatMap((day) => day.activities);
  const doneCount = activities.filter((activity) => activity.completed).length;
  const expensesTotal = trip.expenses.reduce((total, expense) => total + expense.amount, 0);
  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "overview", label: "Overview" },
    { id: "itinerary", label: "Itinerary" },
    { id: "budget", label: "Budget" },
    { id: "crew", label: "Crew board" },
  ];

  return (
    <div className="min-h-screen bg-[#f7f8f6] pb-24 lg:pb-10">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
        <Link href="/app/trips" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950"><ArrowLeft size={16} /> All trips</Link>
        <section className="relative mt-5 overflow-hidden rounded-[2rem] bg-emerald-950 px-6 py-8 text-white sm:px-9 sm:py-10">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[40px] border-white/[0.05]" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${trip.aiMode === "gemini" ? "bg-violet-200 text-violet-950" : "bg-amber-200 text-amber-950"}`}>{trip.aiMode === "gemini" ? "Gemini itinerary" : "Demo itinerary"}</span>
              <span className="rounded-full border border-white/20 px-3 py-1 text-[10px] font-semibold text-emerald-100">{trip.travelStyle} · {trip.pace}</span>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{trip.destination}</h1>
            <p className="mt-2 text-sm text-emerald-100">{trip.durationDays} days · {trip.groupSize} travelers · {new Date(`${trip.startDate}T12:00:00`).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}</p>
            <div className="mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
              <Metric icon={CalendarDays} label="Trip length" value={`${trip.durationDays} days`} />
              <Metric icon={Users} label="Travelers" value={`${trip.groupSize}`} />
              <Metric icon={Wallet} label="Budget / person" value={`${symbol}${trip.budgetPerPerson.toLocaleString()}`} />
            </div>
          </div>
        </section>

        <div className="mt-5 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5">
          {tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === item.id ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{item.label}</button>)}
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}

        {tab === "overview" && (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Mochi&apos;s trip brief</p><h2 className="mt-2 text-xl font-bold text-slate-950">A plan built around your crew</h2></div>
                <Sparkles size={20} className="text-emerald-800" />
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{trip.aiNote}</p>
              <div className="mt-5 flex flex-wrap gap-2">{trip.interests.map((interest) => <span key={interest} className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900">{interest}</span>)}</div>
              {trip.dietaryNeeds && <p className="mt-4 text-sm text-slate-600"><strong className="text-slate-900">Dietary needs:</strong> {trip.dietaryNeeds}</p>}
              {trip.notes && <p className="mt-2 text-sm text-slate-600"><strong className="text-slate-900">Trip notes:</strong> {trip.notes}</p>}
              <Link href="/app/ai" className="mt-6 inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-emerald-500 hover:bg-emerald-50"><Sparkles size={15} /> Ask Mochi about this trip</Link>
            </section>
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
              <h2 className="text-lg font-bold text-slate-950">Your trip at a glance</h2>
              <div className="mt-5 space-y-4">
                <Progress label="Stops checked off" value={doneCount} max={activities.length} />
                <Progress label="Budget used" value={expensesTotal} max={trip.budgetPerPerson * trip.groupSize} display={`${symbol}${expensesTotal.toLocaleString()} of ${symbol}${(trip.budgetPerPerson * trip.groupSize).toLocaleString()}`} />
              </div>
              <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-xs leading-5 text-amber-950"><strong>Prototype note:</strong> Plans, votes and expenses are saved only in this browser. Live group sync requires a shared backend.</div>
            </section>
          </div>
        )}

        {tab === "itinerary" && <Itinerary days={trip.days} onToggle={(dayNumber, activityId) => updateTrip((current) => ({ ...current, days: current.days.map((day) => day.day === dayNumber ? { ...day, activities: day.activities.map((activity) => activity.id === activityId ? { ...activity, completed: !activity.completed } : activity) } : day) }))} onAdd={(dayNumber, title) => updateTrip((current) => addActivity(current, dayNumber, title))} currencySymbol={symbol} />}

        {tab === "budget" && <Budget trip={trip} expensesTotal={expensesTotal} onAddExpense={(expense) => updateTrip((current) => ({ ...current, expenses: [expense, ...current.expenses] }))} onDeleteExpense={(expenseId) => updateTrip((current) => ({ ...current, expenses: current.expenses.filter((expense) => expense.id !== expenseId) }))} onBudgetChange={(amount) => updateTrip((current) => ({ ...current, budgetPerPerson: amount }))} currencySymbol={symbol} />}

        {tab === "crew" && <CrewBoard trip={trip} onVote={(name, choice) => updateTrip((current) => ({ ...current, pollVotes: { ...current.pollVotes, [name]: choice } }))} />}
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) {
  return <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-3"><div className="flex items-center gap-2 text-emerald-100"><Icon size={14} /><span className="text-[10px] font-medium">{label}</span></div><p className="mt-1 text-sm font-bold">{value}</p></div>;
}

function Progress({ label, value, max, display }: { label: string; value: number; max: number; display?: string }) {
  const width = max > 0 ? Math.min(100, value / max * 100) : 0;
  return <div><div className="flex justify-between gap-2 text-xs"><span className="text-slate-600">{label}</span><span className="font-semibold text-slate-900">{display || `${value} / ${max}`}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-700 transition-all" style={{ width: `${width}%` }} /></div></div>;
}

function Itinerary({ days, onToggle, onAdd, currencySymbol }: { days: DemoDay[]; onToggle: (day: number, activityId: string) => void; onAdd: (day: number, title: string) => void; currencySymbol: string }) {
  const [newIdeas, setNewIdeas] = useState<Record<number, string>>({});
  return (
    <div className="mt-5 space-y-4">
      {days.map((day) => <section key={day.day} className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-100 pb-4">
          <div><p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Day {day.day} · {new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</p><h2 className="mt-1 text-xl font-bold text-slate-950">{day.theme}</h2></div>
          <p className="text-xs text-slate-500">{day.activities.length} stops</p>
        </div>
        <p className="mt-3 text-sm text-slate-600">{day.summary}</p>
        <ol className="mt-5 space-y-3">
          {day.activities.map((activity) => <li key={activity.id} className={`flex gap-3 rounded-2xl border p-3.5 transition ${activity.completed ? "border-emerald-200 bg-emerald-50/60" : "border-slate-100 bg-slate-50"}`}>
            <button type="button" onClick={() => onToggle(day.day, activity.id)} aria-label={activity.completed ? `Mark ${activity.title} as not done` : `Mark ${activity.title} as done`} className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${activity.completed ? "bg-emerald-800 text-white" : "border border-slate-300 bg-white text-slate-400"}`}>{activity.completed ? <Check size={14} /> : <Circle size={12} />}</button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="text-xs font-bold text-slate-500">{activity.time}</span><span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-emerald-900">{activity.category}</span></div>
              <h3 className={`mt-1 text-sm font-bold ${activity.completed ? "text-slate-500 line-through" : "text-slate-950"}`}>{activity.title}</h3>
              <p className="mt-1 text-xs leading-5 text-slate-600">{activity.insight}</p>
            </div>
            <span className="shrink-0 text-xs font-semibold text-slate-600">{currencySymbol}{activity.estimatedCost}</span>
          </li>)}
        </ol>
        <form onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const title = newIdeas[day.day]?.trim(); if (title) { onAdd(day.day, title); setNewIdeas((current) => ({ ...current, [day.day]: "" })); } }} className="mt-4 flex gap-2">
          <input value={newIdeas[day.day] || ""} onChange={(event) => setNewIdeas((current) => ({ ...current, [day.day]: event.target.value }))} placeholder="Add your own idea for this day" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
          <button type="submit" disabled={!newIdeas[day.day]?.trim()} className="inline-flex items-center gap-1 rounded-xl bg-slate-950 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"><Plus size={14} /> Add</button>
        </form>
      </section>)}
    </div>
  );
}

function addActivity(trip: DemoTrip, dayNumber: number, title: string): DemoTrip {
  return {
    ...trip,
    days: trip.days.map((day) => day.day === dayNumber ? {
      ...day,
      activities: [...day.activities, {
        id: crypto.randomUUID(),
        title,
        category: "Crew idea",
        time: "Flexible",
        durationMinutes: 60,
        estimatedCost: 0,
        completed: false,
        insight: "Added by your group. Add a cost to the budget when you know more.",
      }],
    } : day),
  };
}

function Budget({ trip, expensesTotal, onAddExpense, onDeleteExpense, onBudgetChange, currencySymbol }: {
  trip: DemoTrip;
  expensesTotal: number;
  onAddExpense: (expense: DemoExpense) => void;
  onDeleteExpense: (id: string) => void;
  onBudgetChange: (amount: number) => void;
  currencySymbol: string;
}) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const groupBudget = trip.budgetPerPerson * trip.groupSize;

  function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) return;
    onAddExpense({ id: crypto.randomUUID(), title: title.trim(), amount: parsedAmount, paidBy: "Guest traveler", date: new Date().toISOString() });
    setTitle("");
    setAmount("");
  }

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Trip budget</p>
        <h2 className="mt-2 text-xl font-bold text-slate-950">Keep your spend in view</h2>
        <label className="mt-5 block text-sm font-semibold text-slate-700">Budget per person ({trip.currency})
          <input type="number" min={0} value={trip.budgetPerPerson} onChange={(event) => onBudgetChange(Math.max(0, Number(event.target.value)))} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-950 outline-none focus:border-emerald-500" />
        </label>
        <div className="mt-5 rounded-2xl bg-emerald-950 p-4 text-white">
          <div className="flex justify-between text-sm"><span className="text-emerald-100">Group budget</span><strong>{currencySymbol}{groupBudget.toLocaleString()}</strong></div>
          <div className="mt-3 flex justify-between text-sm"><span className="text-emerald-100">Expenses logged</span><strong>{currencySymbol}{expensesTotal.toLocaleString()}</strong></div>
          <div className="mt-3 h-px bg-white/15" />
          <div className="mt-3 flex justify-between text-sm"><span className="text-emerald-100">Remaining</span><strong>{currencySymbol}{Math.max(0, groupBudget - expensesTotal).toLocaleString()}</strong></div>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">Estimates are for planning only. This prototype does not connect to booking or payment services.</p>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-bold text-slate-950">Shared expense log</h2>
        <p className="mt-1 text-sm text-slate-600">Add expenses as your group plans. Saved on this device.</p>
        <form onSubmit={submitExpense} className="mt-4 grid gap-2 sm:grid-cols-[1fr_150px_auto]">
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Expense name" className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
          <input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={`Amount (${trip.currency})`} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
          <button type="submit" disabled={!title.trim() || !amount || Number(amount) <= 0} className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40"><Plus size={15} /> Add</button>
        </form>
        <div className="mt-5 divide-y divide-slate-100">
          {trip.expenses.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No expenses yet. Add your first one above.</p> : trip.expenses.map((expense) => <div key={expense.id} className="flex items-center justify-between gap-3 py-3">
            <div><p className="text-sm font-semibold text-slate-900">{expense.title}</p><p className="text-xs text-slate-500">{expense.paidBy} · {new Date(expense.date).toLocaleDateString()}</p></div>
            <div className="flex items-center gap-3"><span className="text-sm font-bold text-slate-900">{currencySymbol}{expense.amount.toLocaleString()}</span><button type="button" onClick={() => onDeleteExpense(expense.id)} className="text-xs font-semibold text-rose-700 hover:underline">Remove</button></div>
          </div>)}
        </div>
      </section>
    </div>
  );
}

function CrewBoard({ trip, onVote }: { trip: DemoTrip; onVote: (name: string, choice: string) => void }) {
  const [voter, setVoter] = useState("You");
  const votes = Object.values(trip.pollVotes);
  const counts = VOTE_OPTIONS.map((choice) => ({ choice, count: votes.filter((vote) => vote === choice).length }));
  const voted = trip.pollVotes[voter];
  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_0.8fr]">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Group decision</p>
        <h2 className="mt-2 text-xl font-bold text-slate-950">What should anchor your trip?</h2>
        <p className="mt-1 text-sm text-slate-600">Vote for the experience your crew most wants to make time for.</p>
        <label className="mt-5 block text-xs font-bold text-slate-600">Voting as
          <select value={voter} onChange={(event) => setVoter(event.target.value)} className="mt-2 block w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900">
            {Array.from({ length: Math.min(8, Math.max(1, trip.groupSize)) }, (_, index) => <option key={index}>{index === 0 ? "You" : `Traveler ${index + 1}`}</option>)}
          </select>
        </label>
        <div className="mt-4 space-y-2">
          {counts.map(({ choice, count }) => {
            const selected = voted === choice;
            return <button key={choice} type="button" onClick={() => onVote(voter, choice)} aria-pressed={selected} className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${selected ? "border-emerald-700 bg-emerald-50 text-emerald-950" : "border-slate-200 text-slate-700 hover:border-emerald-300"}`}><span>{choice}</span><span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-600">{count}</span></button>;
          })}
        </div>
      </section>
      <aside className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Users size={19} /></div>
        <h2 className="mt-4 text-lg font-bold text-slate-950">A little more in sync</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Votes, custom itinerary ideas and expenses help your group make decisions before the trip begins.</p>
        <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-xs leading-5 text-amber-950"><strong>Demo voting:</strong> choose a traveler name to simulate each vote on this device. These votes are not shared across devices.</p>
        <Link href="/app/ai" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-900 hover:text-emerald-700"><MapPin size={15} /> Ask Mochi for a group idea</Link>
      </aside>
    </div>
  );
}
