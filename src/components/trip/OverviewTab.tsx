"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock, MapPin, Sparkles, Megaphone, Users, Sun, CloudRain, Wind,
  Compass, ShieldCheck, CreditCard, Plug, PhoneCall, AlertTriangle,
  CheckCircle2, XCircle, ChevronRight, RefreshCw, Send, Loader2, Utensils
} from "lucide-react";
import { type Trip, type UserProfile, type TripMetadata, type TripInternationalInfo, type JoinRequest, api } from "@/lib/api/client";
import { WeatherService, type WeatherForecast } from "@/lib/api/weather";
import { PackingCard } from "./PackingCard";
import { env } from "@/lib/env";

interface OverviewTabProps {
  trip: Trip;
  members: UserProfile[];
  tripId: string;
  canEdit: boolean;
  me: string | null;
  onRefresh: () => void;
}

export function OverviewTab({
  trip,
  members,
  tripId,
  canEdit,
  me,
  onRefresh,
}: OverviewTabProps) {
  const [metadata, setMetadata] = useState<TripMetadata | null>(null);
  const [internationalInfo, setInternationalInfo] = useState<TripInternationalInfo | null>(null);
  const [weather, setWeather] = useState<WeatherForecast | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState<string>("");
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [announcementInput, setAnnouncementInput] = useState("");
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [announcementSaving, setAnnouncementSaving] = useState(false);

  const daysUntil = trip.startDate
    ? Math.ceil((new Date(trip.startDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  useEffect(() => {
    loadMetadata();
    loadWeather();
    loadAiSummary();
    if (canEdit) {
      loadJoinRequests();
    }
  }, [tripId]);

  async function loadMetadata() {
    try {
      const [meta, intl] = await Promise.all([
        api.getTripMetadata(tripId),
        api.getTripInternationalInfo(tripId),
      ]);
      setMetadata(meta);
      setInternationalInfo(intl);
      if (meta?.pinned_announcement) {
        setAnnouncementInput(meta.pinned_announcement);
      }
    } catch {}
  }

  async function loadWeather() {
    setWeatherLoading(true);
    try {
      const w = await WeatherService.getWeatherForTrip(tripId, trip.location);
      setWeather(w);
    } catch {} finally {
      setWeatherLoading(false);
    }
  }

  async function loadAiSummary() {
    setAiSummaryLoading(true);
    try {
      const summary = await api.getAiTripSummary(trip);
      setAiSummary(summary);
    } catch {
      setAiSummary(`Your trip to ${trip.location} is being actively coordinated with ${members.length} travelers!`);
    } finally {
      setAiSummaryLoading(false);
    }
  }

  async function loadJoinRequests() {
    try {
      const reqs = await api.getJoinRequests(tripId);
      setJoinRequests((reqs as any[]) || []);
    } catch {}
  }

  async function handleSaveAnnouncement() {
    setAnnouncementSaving(true);
    try {
      await api.updateTripAnnouncement(tripId, announcementInput.trim() || null);
      setAnnouncementModalOpen(false);
      onRefresh();
      loadMetadata();
    } catch {
      alert("Failed to broadcast announcement.");
    } finally {
      setAnnouncementSaving(false);
    }
  }

  async function handleApproveRequest(req: JoinRequest) {
    try {
      await api.approveJoinRequest(tripId, req.id, req.user_id);
      setJoinRequests((prev) => prev.filter((r) => r.id !== req.id));
      onRefresh();
    } catch {
      alert("Failed to approve request.");
    }
  }

  async function handleDeclineRequest(requestId: string) {
    try {
      await api.declineJoinRequest(requestId);
      setJoinRequests((prev) => prev.filter((r) => r.id !== requestId));
    } catch {
      alert("Failed to decline request.");
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* ─── Main Content (2 cols) ─── */}
      <div className="lg:col-span-2 space-y-6 min-w-0">
        {/* Countdown Banner */}
        {daysUntil !== null && (
          <div
            className={`rounded-2xl p-4 sm:p-5 border flex items-center justify-between gap-3 sm:gap-4 shadow-xs overflow-hidden ${
              daysUntil > 0
                ? "bg-gradient-to-r from-blue-500/10 via-indigo-500/5 to-transparent border-blue-200/80 text-blue-950"
                : daysUntil === 0
                ? "bg-gradient-to-r from-emerald-500/10 via-green-500/5 to-transparent border-emerald-200/80 text-emerald-950"
                : "bg-slate-50 border-slate-200 text-slate-800"
            }`}
          >
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  daysUntil > 0
                    ? "bg-blue-600 text-white"
                    : daysUntil === 0
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-sm sm:text-lg font-bold truncate">
                  {daysUntil > 0
                    ? `Trip kicks off in ${daysUntil} day${daysUntil === 1 ? "" : "s"}!`
                    : daysUntil === 0
                    ? "Trip is happening today! 🎒"
                    : "Trip has concluded."}
                </p>
                <p className="text-xs opacity-75 mt-0.5 truncate">
                  {trip.startDate &&
                    new Date(trip.startDate).toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                </p>
              </div>
            </div>
            {daysUntil > 0 && (
              <span className="hidden sm:block text-2xl sm:text-3xl font-extrabold opacity-30 font-mono shrink-0">
                D-{daysUntil}
              </span>
            )}
          </div>
        )}

        {/* Pinned Broadcast Announcement */}
        {(metadata?.pinned_announcement || canEdit) && (
          <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Megaphone size={18} className="text-amber-700" />
                <h3 className="font-bold text-amber-950 text-sm">Broadcast Announcement</h3>
              </div>
              {canEdit && (
                <button
                  onClick={() => {
                    setAnnouncementInput(metadata?.pinned_announcement || "");
                    setAnnouncementModalOpen(true);
                  }}
                  className="text-xs font-semibold text-amber-800 hover:text-amber-950 underline"
                >
                  {metadata?.pinned_announcement ? "Edit" : "+ Set"}
                </button>
              )}
            </div>
            {metadata?.pinned_announcement ? (
              <p className="text-sm text-amber-900 leading-relaxed font-medium">
                &ldquo;{metadata.pinned_announcement}&rdquo;
              </p>
            ) : (
              <p className="text-xs text-amber-700/80">
                No announcement broadcasted yet. Set one to alert all crew members.
              </p>
            )}
          </div>
        )}

        {/* Mochi AI Trip Summary */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-5 shadow-md border border-slate-700/50">
          <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 grid place-items-center">
                <Sparkles size={15} />
              </div>
              <div>
                <h3 className="font-bold text-xs uppercase tracking-wider text-sky-200">
                  Mochi AI Trip Summary
                </h3>
              </div>
            </div>
            <button
              onClick={loadAiSummary}
              disabled={aiSummaryLoading}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              title="Regenerate summary"
            >
              <RefreshCw size={14} className={aiSummaryLoading ? "animate-spin" : ""} />
            </button>
          </div>

          {aiSummaryLoading ? (
            <div className="flex items-center gap-2 text-sm text-slate-300 py-3">
              <Loader2 size={16} className="animate-spin text-sky-400" />
              Mochi is analyzing trip updates...
            </div>
          ) : (
            <div className="space-y-2.5">
              {parseAiTripSummary(aiSummary).map((point, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.07] transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/20 flex items-center justify-center text-base shrink-0 shadow-inner">
                    {point.icon || <Sparkles size={14} className="text-sky-300" />}
                  </div>
                  <div className="flex-1 text-sm leading-relaxed pt-0.5">
                    {point.title && (
                      <span className="font-bold text-sky-100 mr-1.5 tracking-wide">
                        {point.title}:
                      </span>
                    )}
                    <span className="text-slate-200 font-normal">
                      {renderFormattedSummaryText(point.body)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weather Forecast Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sun size={18} className="text-amber-500" />
              <h3 className="font-bold text-slate-900 text-base">Weather Forecast</h3>
            </div>
            <span className="text-xs text-slate-500 font-medium">{trip.location}</span>
          </div>

          {weatherLoading && (
            <div className="h-24 bg-slate-50 rounded-xl animate-pulse flex items-center justify-center text-xs text-slate-400">
              Loading weather data...
            </div>
          )}

          {!weatherLoading && weather && (
            <div>
              {/* Current */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-50 p-4 rounded-xl mb-3 gap-3">
                <div>
                  <p className="text-3xl font-extrabold text-slate-900">{weather.current.tempC}°C</p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Feels like {weather.current.feelsLikeC}°C · {weather.current.condition}
                  </p>
                </div>
                <div className="flex sm:flex-col flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <p>💧 Humidity: {weather.current.humidity}%</p>
                  <p>💨 Wind: {weather.current.windKph} km/h</p>
                  <p>☀️ UV Index: {weather.current.uv}</p>
                </div>
              </div>

              {/* 3-Day Forecast */}
              {weather.days?.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {weather.days.slice(0, 3).map((d) => (
                    <div key={d.date} className="bg-slate-50/70 p-2.5 rounded-xl text-center border border-slate-100">
                      <p className="text-[11px] font-bold text-slate-500">
                        {new Date(d.date).toLocaleDateString("en-US", { weekday: "short" })}
                      </p>
                      <p className="text-sm font-bold text-slate-900 my-1">{d.maxTempC}° / {d.minTempC}°</p>
                      <p className="text-[10px] text-slate-500 truncate">{d.condition}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!weatherLoading && !weather && (
            <p className="text-xs text-slate-500 py-3 text-center">
              Weather forecast for {trip.location} will be automatically updated as dates approach.
            </p>
          )}
        </div>

        {/* Destination Intelligence & Local Insights */}
        {metadata && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Compass size={18} className="text-blue-600" />
              <h3 className="font-bold text-slate-900 text-base">Destination Guide &amp; Insights</h3>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {metadata.best_time_to_visit && (
                <div className="bg-slate-50 p-3.5 rounded-xl">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Best Time to Visit</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {metadata.best_time_weather_emoji || "☀️"} {metadata.best_time_to_visit}
                  </p>
                  {metadata.avg_temp_range && (
                    <p className="text-xs text-slate-500 mt-0.5">Average Temp: {metadata.avg_temp_range}</p>
                  )}
                </div>
              )}

              {metadata.currency_code && (
                <div className="bg-slate-50 p-3.5 rounded-xl">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Local Currency</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {metadata.currency_code} ({metadata.currency_name || metadata.currency_code})
                  </p>
                </div>
              )}

              {metadata.visa_required && (
                <div className="bg-slate-50 p-3.5 rounded-xl">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Visa Rules</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">{metadata.visa_required}</p>
                </div>
              )}

              {metadata.emergency_number && (
                <div className="bg-slate-50 p-3.5 rounded-xl">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Emergency Contact</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">📞 {metadata.emergency_number}</p>
                </div>
              )}
            </div>

            {/* Top Attractions & Food */}
            {metadata.top_attractions && metadata.top_attractions.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-bold text-slate-700 mb-2">Must-Visit Attractions</p>
                <div className="flex flex-wrap gap-1.5">
                  {metadata.top_attractions.map((att) => (
                    <span key={att} className="text-xs font-medium bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg">
                      📍 {att}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {metadata.local_food_recommendations && (
              <div className="pt-2">
                <p className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                  <Utensils size={14} className="text-amber-600" /> Must-Try Local Food
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(Array.isArray(metadata.local_food_recommendations)
                    ? metadata.local_food_recommendations
                    : [metadata.local_food_recommendations]
                  ).map((food) => (
                    <span key={food} className="text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200/50 px-2.5 py-1 rounded-lg">
                      🍜 {food}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* International Travel Advisory Card */}
        {internationalInfo && Boolean(internationalInfo.power_plug_type || internationalInfo.currency_advice || internationalInfo.sim_and_connectivity || internationalInfo.safety_advisory || internationalInfo.visa_summary) && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-base">International Advisory</h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              {internationalInfo.power_plug_type && (
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="font-bold text-slate-700 flex items-center gap-1">
                    <Plug size={13} /> Power Plugs
                  </p>
                  <p className="text-slate-600 mt-0.5">{internationalInfo.power_plug_type}</p>
                </div>
              )}
              {internationalInfo.currency_advice && (
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="font-bold text-slate-700 flex items-center gap-1">
                    <CreditCard size={13} /> Cash &amp; Cards
                  </p>
                  <p className="text-slate-600 mt-0.5">{internationalInfo.currency_advice}</p>
                </div>
              )}
              {internationalInfo.sim_and_connectivity && (
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="font-bold text-slate-700">📱 SIM &amp; Connectivity</p>
                  <p className="text-slate-600 mt-0.5">{internationalInfo.sim_and_connectivity}</p>
                </div>
              )}
              {internationalInfo.safety_advisory && (
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="font-bold text-slate-700">🛡️ Safety Advisory</p>
                  <p className="text-slate-600 mt-0.5">{internationalInfo.safety_advisory}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Packing Checklist in Overview */}
        <PackingCard tripId={tripId} canEdit={canEdit} />
      </div>

      {/* ─── Sidebar (1 col) ─── */}
      <div className="space-y-6">
        {/* Pending Join Requests (Admins only) */}
        {canEdit && joinRequests.length > 0 && (
          <div className="bg-white rounded-2xl border border-blue-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Users size={16} className="text-blue-600" />
                Join Requests ({joinRequests.length})
              </h3>
            </div>
            <div className="space-y-3">
              {joinRequests.map((req) => (
                <div key={req.id} className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <p className="text-xs font-bold text-slate-900 truncate">{req.full_name || "Traveler"}</p>
                  <p className="text-[11px] text-slate-500 truncate">{req.email || req.user_id}</p>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleApproveRequest(req)}
                      className="flex-1 py-1 bg-slate-900 text-white rounded-lg text-[11px] font-semibold hover:bg-slate-800"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleDeclineRequest(req.id)}
                      className="px-2.5 py-1 text-slate-500 hover:text-red-600 text-[11px] font-medium"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Crew Members List */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-sm">
              Trip Crew ({Math.max(members.length, 1)})
            </h3>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {(members.length > 0 ? members : [{ uid: trip.createdBy || me || "creator", displayName: "Organizer", username: "organizer" } as UserProfile]).map((m) => {
              const isAdmin = (trip.adminIds || []).includes(m.uid) || trip.createdBy === m.uid;
              const isCreator = trip.createdBy === m.uid;
              return (
                <Link
                  key={m.uid}
                  href={`/app/profile/${m.uid}`}
                  className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-50 transition-colors group"
                >
                  <div className="w-9 h-9 rounded-full bg-slate-200 overflow-hidden shrink-0 border border-slate-100">
                    {m.avatarUrl ? (
                      <img src={env.resolveMediaUrl(m.avatarUrl)} alt={m.displayName || m.username || ""} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bold text-slate-500 text-xs uppercase">
                        {(m.displayName || m.username || "U")[0]}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                      {m.displayName || m.username || "Member"}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {isCreator ? "Trip Host" : isAdmin ? "Admin" : "Squad Member"}
                    </p>
                  </div>
                  {isAdmin && (
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/60 px-2 py-0.5 rounded-full">
                      {isCreator ? "Host" : "Admin"}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Ask Mochi AI Button */}
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-blue-100 rounded-2xl p-5 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-1.5">
            <Sparkles size={16} className="text-blue-600" /> Ask Mochi Assistant
          </h3>
          <p className="text-xs text-slate-600 mb-3">
            Ask questions about itineraries, local transit, food spots, or budget tips.
          </p>
          <Link
            href="/app/ai"
            className="w-full inline-flex items-center justify-center py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-xs"
          >
            Chat with Mochi →
          </Link>
        </div>
      </div>

      {/* Broadcast Announcement Modal */}
      {announcementModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Megaphone size={18} className="text-amber-600" /> Broadcast Announcement
              </h3>
              <button onClick={() => setAnnouncementModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            <textarea
              rows={3}
              value={announcementInput}
              onChange={(e) => setAnnouncementInput(e.target.value)}
              placeholder="e.g. Meeting at 08:30 AM in hotel lobby before the morning tour."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAnnouncementModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAnnouncement}
                disabled={announcementSaving}
                className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 disabled:opacity-50"
              >
                {announcementSaving ? "Broadcasting..." : "Broadcast"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface FormattedSummaryPoint {
  icon?: string;
  title?: string;
  body: string;
}

/**
 * Parses raw AI response into clean, structured highlight points,
 * stripping markdown bullet artifacts (*, -, •) and extracting emojis & bold titles.
 */
function parseAiTripSummary(rawText: string): FormattedSummaryPoint[] {
  if (!rawText || !rawText.trim()) return [];

  const rawLines = rawText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const points: FormattedSummaryPoint[] = [];

  for (const line of rawLines) {
    // Strip leading bullets: '*', '-', '•', '1.', etc.
    let text = line.replace(/^([*\-•]|\d+\.)\s*/, "").trim();
    if (!text) continue;

    // Check for leading emoji or country flag (e.g. 🇨🇭, 💰, 🚀, ✨)
    let emoji: string | undefined;
    const emojiMatch = text.match(/^([\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|\p{Emoji_Presentation}|\p{Extended_Pictographic}|[^\x00-\x7F])+/u) ||
      text.match(/^([^\w\s\d*]{1,4})/);
    if (emojiMatch && !emojiMatch[0].startsWith("*") && !emojiMatch[0].startsWith("-")) {
      emoji = emojiMatch[0].trim();
      text = text.slice(emoji.length).trim();
    }

    // Check for bold title: **Title:** Body or **Title** - Body
    let title: string | undefined;
    let body = text;

    const boldMatch = text.match(/^\*\*(.*?)\*\*[:\-—]?\s*([\s\S]*)$/);
    if (boldMatch) {
      title = boldMatch[1].replace(/[:\-—]$/, "").trim();
      body = boldMatch[2].trim();
    } else {
      // Fallback: check for "Title: Description" format without asterisks
      const colonMatch = text.match(/^([A-Za-z0-9\s]{3,35}):\s+([\s\S]*)$/);
      if (colonMatch && !text.includes("**")) {
        title = colonMatch[1].trim();
        body = colonMatch[2].trim();
      }
    }

    points.push({
      icon: emoji,
      title: title ? title.replace(/\*\*/g, "") : undefined,
      body: body,
    });
  }

  return points.length > 0 ? points : [{ body: rawText.replace(/\*\*/g, "") }];
}

/**
 * Renders inline **bold** text as strong elements and strips raw asterisks.
 */
function renderFormattedSummaryText(text: string) {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
