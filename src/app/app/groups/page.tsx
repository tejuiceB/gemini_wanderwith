"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock3, MapPin, MessageSquare, Users } from "lucide-react";
import { OperationsHeader, StatusPill } from "@/components/app/OperationsUI";
import { formatTime, stagePlannedActions } from "@/lib/operations-demo";
import { useOperationsState } from "@/hooks/useOperationsState";

export default function GroupsPage() {
  const { state, error, refresh } = useOperationsState();
  const [pickupTimes, setPickupTimes] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  function stagePickup(tripId: string) {
    const trip = state?.trips.find((item) => item.id === tripId);
    if (!trip) return;
    const pickupTime = pickupTimes[tripId] || trip.pickupTime;
    try {
      stagePlannedActions([{
        type: "pickup_update",
        title: `Update ${trip.destination} pickup to ${formatTime(pickupTime)}`,
        description: `Change the pickup schedule at ${trip.pickupLocation}. Review before applying.`,
        destination: trip.destination,
        tripId: trip.id,
        pickupTime,
      }]);
      setNotice(`Pickup change staged for ${trip.name}. It has not been applied yet.`);
      refresh();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Could not stage this pickup change.");
    }
  }

  function stageBroadcast(tripId: string) {
    const trip = state?.trips.find((item) => item.id === tripId);
    if (!trip) return;
    try {
      stagePlannedActions([{
        type: "broadcast",
        title: `Draft a pickup reminder for the ${trip.destination} group`,
        description: `Prepare a reminder for ${trip.confirmedCount} confirmed travellers at ${trip.pickupLocation}.`,
        destination: trip.destination,
        tripId: trip.id,
        pickupTime: trip.pickupTime,
        message: `Reminder: your ${trip.destination} group pickup is at ${formatTime(trip.pickupTime)} from ${trip.pickupLocation}. Please arrive 15 minutes early.`,
      }]);
      setNotice(`A broadcast draft for ${trip.name} is awaiting approval. No message was sent.`);
      refresh();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Could not stage this group reminder.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-4 py-6 pb-28 sm:px-7 lg:px-10 lg:py-9 lg:pb-10">
      <div className="mx-auto max-w-[1200px]">
        <OperationsHeader
          eyebrow="Group coordination"
          title="Trips & traveller groups"
          description="Review sample rosters, pickup details and itinerary notes. Schedule changes and group messages wait in the approval queue."
          action={<Link href="/app/trips" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Personal trip planner <ArrowUpRight size={15} /></Link>}
        />
        {error && <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}
        {notice && <div aria-live="polite" className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">{notice}</div>}

        <div className="grid gap-4 lg:grid-cols-2">
          {(state?.trips || []).map((trip) => {
            const departure = new Date(`${trip.departureDate}T12:00:00`);
            const confirmedTotal = trip.confirmedCount + trip.pendingCount;
            return (
              <article key={trip.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill tone={trip.status === "In progress" ? "green" : "blue"}>{trip.status}</StatusPill>
                        <span className="text-xs text-slate-500">{trip.destination}</span>
                      </div>
                      <h2 className="mt-2 text-xl font-bold text-slate-950">{trip.name}</h2>
                    </div>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-800"><MapPin size={20} /></span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <Info label="Departure" value={departure.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} icon={<CalendarDays size={15} />} />
                    <Info label="Pickup" value={formatTime(trip.pickupTime)} icon={<Clock3 size={15} />} />
                    <Info label="Confirmed" value={`${trip.confirmedCount} travellers`} icon={<Users size={15} />} />
                    <Info label="Awaiting reply" value={`${trip.pendingCount} travellers`} icon={<MessageSquare size={15} />} />
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-sm text-slate-600"><MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />{trip.pickupLocation}</p>
                </div>

                <div className="grid gap-5 p-5 sm:p-6">
                  <section>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">Sample roster</h3>
                      <span className="text-[11px] text-slate-500">{trip.participants?.length || 0} of {confirmedTotal} displayed</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(trip.participants || []).map((name) => <span key={name} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">{name}</span>)}
                      {!trip.participants?.length && <p className="text-xs text-slate-500">No sample participant names available.</p>}
                    </div>
                  </section>

                  <section>
                    <h3 className="text-sm font-bold text-slate-900">Itinerary highlights</h3>
                    <ol className="mt-2 grid gap-2 sm:grid-cols-2">
                      {trip.itinerary.map((item, index) => <li key={`${trip.id}-${item}`} className="flex gap-2 rounded-xl bg-slate-50 p-2.5 text-xs leading-5 text-slate-700"><span className="font-bold text-blue-700">{String(index + 1).padStart(2, "0")}</span>{item}</li>)}
                    </ol>
                  </section>

                  <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_auto] sm:items-end">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-600">Proposed pickup time</span>
                      <input type="time" value={pickupTimes[trip.id] ?? trip.pickupTime} onChange={(event) => setPickupTimes((current) => ({ ...current, [trip.id]: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400 sm:w-44" />
                    </label>
                    <div className="flex flex-wrap gap-2 sm:justify-end">
                      <button type="button" onClick={() => stagePickup(trip.id)} className="rounded-full bg-slate-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800">Stage schedule change</button>
                      <button type="button" onClick={() => stageBroadcast(trip.id)} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"><MessageSquare size={14} /> Draft group reminder</button>
                    </div>
                  </div>
                  {trip.lastBroadcast && <p className="text-xs text-emerald-700">Last simulated broadcast approved {new Date(trip.lastBroadcast).toLocaleString()}.</p>}
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-5 text-center text-xs text-slate-500">Local demo roster and schedule · approved changes update this browser only; group messages are never sent.</p>
      </div>
    </div>
  );
}

function Info({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3"><span className="text-slate-400">{icon}</span><div><p className="text-[10px] text-slate-500">{label}</p><p className="text-xs font-semibold text-slate-800">{value}</p></div></div>;
}
