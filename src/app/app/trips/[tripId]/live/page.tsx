"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, Navigation, Music, MapPin } from "lucide-react";
import { api, type Trip, type TripDay } from "@/lib/api/client";

export default function ActiveTripPage() {
  const params = useParams();
  const tripId = params.tripId as string;
  const [trip, setTrip] = useState<Trip | null>(null);
  const [plan, setPlan] = useState<TripDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [sosOpen, setSosOpen] = useState(false);
  const [sosSending, setSosSending] = useState(false);
  const [sosSent, setSosSent] = useState(false);
  const [sosError, setSosError] = useState("");

  async function sendSos() {
    if (sosSending) return;
    setSosSending(true);
    setSosError("");
    try {
      await api.dataInsert("trip_activities", {
        trip_id: tripId,
        type: "sos",
        summary: `SOS alert raised for ${trip?.name || "this trip"}`,
        created_at: new Date().toISOString(),
      });
      setSosSent(true);
    } catch (err) {
      setSosError(err instanceof Error ? err.message : "Couldn't send the alert. Try again.");
    } finally {
      setSosSending(false);
    }
  }

  useEffect(() => {
    Promise.all([api.getTrip(tripId), api.getTripPlan(tripId)])
      .then(([t, p]) => { setTrip(t); setPlan(p || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tripId]);

  if (loading) return <div className="min-h-screen bg-slate-100 flex items-center justify-center"><div className="w-8 h-8 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" /></div>;

  // Current day's places for the timeline
  const today = plan.find((d) => {
    if (!d.date) return d.dayNumber === 1;
    return new Date(d.date).toDateString() === new Date().toDateString();
  }) || plan[0];
  const places = today?.places || [];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col relative">
      {/* Top bar overlay */}
      <div className="absolute top-0 left-0 right-0 z-30 m-4">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/80 px-5 py-4 flex items-center gap-4">
          <Link href={`/app/trips/${tripId}`} className="text-slate-500 hover:text-slate-700 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-bold text-slate-900 truncate">{trip?.name || "Trip"} — Day {today?.dayNumber || 1}</h2>
            <p className="text-xs text-slate-500">{trip?.location}</p>
          </div>
          {/* SOS — shares the trip's emergency info with members */}
          <button
            onClick={() => setSosOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
          >
            <AlertTriangle size={14} /> SOS
          </button>
        </div>
      </div>

      {sosOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sos-title"
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 px-4"
          onClick={(e) => { if (e.target === e.currentTarget) setSosOpen(false); }}
        >
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6">
            <div className="w-12 h-12 rounded-full bg-red-50 grid place-items-center mb-4">
              <AlertTriangle size={22} className="text-red-600" />
            </div>
            <h3 id="sos-title" className="text-lg font-bold text-slate-900 mb-1">Send an SOS alert?</h3>
            <p className="text-sm text-slate-500 mb-5">
              This notifies every member of {trip?.name || "this trip"} with your current trip location.
            </p>
            {sosError && <p className="text-sm text-red-600 mb-3">{sosError}</p>}
            {sosSent ? (
              <p className="text-sm font-medium text-emerald-600 mb-4">Alert sent to your trip members.</p>
            ) : null}
            <div className="flex gap-3">
              <button
                onClick={() => setSosOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {sosSent ? "Close" : "Cancel"}
              </button>
              {!sosSent && (
                <button
                  onClick={sendSos}
                  disabled={sosSending}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60"
                >
                  {sosSending ? "Sending…" : "Send SOS"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Map area */}
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-200 to-blue-50 min-h-[500px]">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-white/80 flex items-center justify-center mx-auto mb-4 shadow-md">
            <Navigation size={32} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-1">Live Map View</h3>
          <p className="text-sm text-slate-500 max-w-xs mx-auto">
            Google Maps with live GPS tracking, route polyline, and nearby place markers would render here.
          </p>
          <p className="text-xs text-slate-400 mt-4">Requires Google Maps API key and location permissions</p>
        </div>
      </div>

      {/* Bottom timeline panel */}
      <div className="absolute bottom-0 left-0 right-0 z-30 m-4">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/80 p-4">
          {/* Spotify mini player */}
          <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-xl bg-green-50 border border-green-100">
            <Music size={14} className="text-green-600" />
            <span className="text-xs font-medium text-green-700 flex-1">Now Playing: Summer Vibes — Petit Biscuit</span>
            <div className="w-4 h-4 rounded-full bg-green-500" />
          </div>

          {/* Timeline */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {places.length === 0 && (
              <p className="text-xs text-slate-400 py-3 px-2">No itinerary for today. Generate a plan first.</p>
            )}
            {places.map((place, i) => (
              <button
                key={place.id}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-all ${
                  i === 0
                    ? "bg-slate-900 text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <MapPin size={14} />
                <span className="max-w-[120px] truncate">{place.name}</span>
                {place.arrivalTime && <span className="text-[10px] opacity-70">{place.arrivalTime}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
