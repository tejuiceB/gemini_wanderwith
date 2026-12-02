"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Plus, Search, Trash2 } from "lucide-react";
import { currencySymbols, deleteDemoTrip, getDemoTrips, type DemoTrip } from "@/lib/demo";

export default function TripsPage() {
  const [trips, setTrips] = useState<DemoTrip[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const loadTrips = useCallback(() => {
    try {
      setTrips(getDemoTrips());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn't load trips saved on this device.");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadTrips, 0);
    return () => window.clearTimeout(timer);
  }, [loadTrips]);

  const filteredTrips = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? trips.filter((trip) => trip.destination.toLowerCase().includes(query)) : trips;
  }, [trips, search]);

  function removeTrip(trip: DemoTrip) {
    if (!window.confirm(`Delete the ${trip.destination} trip from this device?`)) return;
    try {
      deleteDemoTrip(trip.id);
      loadTrips();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn't delete this trip.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8f6] px-4 py-7 pb-24 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">Your travel board</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">My trips</h1>
            <p className="mt-2 text-sm text-slate-600">Your plans stay on this device. No account needed.</p>
          </div>
          <Link href="/app/create" className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"><Plus size={16} /> Plan a trip</Link>
        </div>

        <div className="relative mt-7 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a destination…" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
        </div>

        {error && <div role="alert" className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}
        {!error && filteredTrips.length === 0 && (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><MapPin size={22} /></div>
            <h2 className="mt-4 text-lg font-bold text-slate-950">{trips.length ? "No trips match that search" : "No trips saved yet"}</h2>
            <p className="mt-2 text-sm text-slate-600">{trips.length ? "Try another destination." : "Create a trip from your details and start your travel board."}</p>
            {!trips.length && <Link href="/app/create" className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-900 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-950"><Plus size={16} /> Create a trip</Link>}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredTrips.map((trip) => {
            const symbol = currencySymbols[trip.currency] || `${trip.currency} `;
            const completed = trip.days.flatMap((day) => day.activities).filter((activity) => activity.completed).length;
            const total = trip.days.flatMap((day) => day.activities).length;
            return (
              <article key={trip.id} className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                <Link href={`/app/trips/${trip.id}`} className="block p-5 transition hover:bg-emerald-50/40">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">{trip.durationDays} days · {trip.groupSize} travelers</p>
                      <h2 className="mt-2 truncate text-xl font-bold text-slate-950">{trip.destination}</h2>
                    </div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-50 text-slate-600"><ArrowRight size={17} /></span>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">{new Date(`${trip.startDate}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} · {trip.travelStyle}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                    <span className="text-slate-500">Itinerary progress</span>
                    <span className="font-semibold text-slate-800">{completed}/{total} stops</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-700 transition-all" style={{ width: `${total ? completed / total * 100 : 0}%` }} /></div>
                  <p className="mt-3 text-sm font-bold text-slate-900">{symbol}{trip.budgetPerPerson.toLocaleString()} <span className="font-normal text-slate-500">per person</span></p>
                </Link>
                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${trip.aiMode === "gemini" ? "bg-violet-100 text-violet-800" : "bg-amber-100 text-amber-900"}`}>{trip.aiMode === "gemini" ? "Gemini" : "Demo AI"}</span>
                  <button type="button" onClick={() => removeTrip(trip)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700"><Trash2 size={13} /> Delete</button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
