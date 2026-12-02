"use client";

import { useEffect, useState } from "react";
import {
  Map as MapIcon, Sparkles, Plus, Trash2, ArrowUp, ArrowDown, Edit3, Navigation,
  Clock, DollarSign, Loader2, AlertCircle, Compass, Check, X, Camera
} from "lucide-react";
import { type Trip, type TripDay, type TripPlace, api } from "@/lib/api/client";
import { env } from "@/lib/env";
import { fetchLivePlacePhoto, isInvalidPhotoUrl } from "@/lib/scenicPhotos";
import { RegeneratePlanModal } from "./RegeneratePlanModal";
import { TripMap } from "./TripMap";
import { PlaceDetailModal } from "./PlaceDetailModal";

interface PlanTabProps {
  tripId: string;
  trip: Trip;
  canEdit: boolean;
}

function kmBetween(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function PlanTab({ tripId, trip, canEdit }: PlanTabProps) {
  const [days, setDays] = useState<TripDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");
  const [autoTried, setAutoTried] = useState(false);
  const [regenModalOpen, setRegenModalOpen] = useState(false);

  // Place Detail Modal State
  const [selectedPlace, setSelectedPlace] = useState<TripPlace | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Single Day Tweak state
  const [tweakModalOpen, setTweakModalOpen] = useState(false);
  const [tweakPrompt, setTweakPrompt] = useState("");
  const [tweaking, setTweaking] = useState(false);

  // Add Place modal state
  const [addPlaceModalOpen, setAddPlaceModalOpen] = useState(false);
  const [placeName, setPlaceName] = useState("");
  const [placeType, setPlaceType] = useState("Attraction");
  const [placeTime, setPlaceTime] = useState("09:00 AM");
  const [placeInsight, setPlaceInsight] = useState("");
  const [placeTransit, setPlaceTransit] = useState("");
  const [placeCost, setPlaceCost] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState<Array<{ name: string; type: string; ai_insight: string }>>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  useEffect(() => {
    loadPlan();
  }, [tripId]);

  // Background continuation: if the trip was launched before its plan finished
  // generating, the itinerary is empty. Auto-start generation once for the
  // owner so the plan fills in without needing a manual click (Flutter parity).
  useEffect(() => {
    if (!loading && days.length === 0 && canEdit && !generating && !genError && !autoTried) {
      setAutoTried(true);
      handleInitialGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, days.length, canEdit, generating, genError, autoTried]);

  async function loadPlan() {
    try {
      let data = await api.getTripPlan(tripId);
      if ((!data || data.length === 0)) {
        // Check if trip.metadata carries a prefetched ai_plan (Flutter parity)
        const rawMeta = trip.metadata as any;
        if (rawMeta?.ai_plan?.day_plans?.length) {
          setGenerating(true);
          await api.persistTripExtras(tripId, { plan: rawMeta.ai_plan, location: trip.location });
          data = await api.getTripPlan(tripId);
        }
      }

      if (data && data.length > 0) {
        setDays(data);

        // Geocode Destination to get accurate center
        let destCoords: [number, number] | null = null;
        if (trip.location) {
          try {
            const dest = await api.searchPlace(trip.location);
            if (dest?.latitude && dest?.longitude) {
              destCoords = [dest.latitude, dest.longitude];
            }
          } catch {}
        }

        const isOutlier = (p: TripPlace) =>
          !!destCoords &&
          typeof p.latitude === "number" &&
          typeof p.longitude === "number" &&
          (p.latitude !== 0 || p.longitude !== 0) &&
          kmBetween(destCoords[0], destCoords[1], p.latitude, p.longitude) > 35;

        // Background pass to resolve any missing lat/lng, outliers or broken/logo photos
        const hasUnresolved = data.some((day) =>
          day.places.some(
            (p) =>
              !p.latitude ||
              !p.longitude ||
              (p.latitude === 0 && p.longitude === 0) ||
              isInvalidPhotoUrl(p.imageUrl) ||
              isOutlier(p)
          )
        );

        if (hasUnresolved) {
          (async () => {
            const updatedDays = await Promise.all(
              data.map(async (day) => {
                const updatedPlaces = await Promise.all(
                  day.places.map(async (p) => {
                    let lat = p.latitude;
                    let lng = p.longitude;
                    let img = p.imageUrl;
                    const badCoord = !lat || !lng || (lat === 0 && lng === 0) || isOutlier(p);

                    if (badCoord || !img || isInvalidPhotoUrl(img)) {
                      try {
                        const details = await api.searchPlace(`${p.name}, ${trip.location}`);
                        if (details) {
                          lat = details.latitude && details.latitude !== 0 ? details.latitude : lat;
                          lng = details.longitude && details.longitude !== 0 ? details.longitude : lng;
                          if (details.photoUrl && !isInvalidPhotoUrl(details.photoUrl)) {
                            img = details.photoUrl;
                          }
                        }
                      } catch {}
                    }

                    if (!img || isInvalidPhotoUrl(img)) {
                      img = await fetchLivePlacePhoto(p.name, trip.location, api.landmarkPhoto);
                    }

                    return {
                      ...p,
                      latitude: lat,
                      longitude: lng,
                      imageUrl: img,
                    };
                  })
                );

                // De-duplicate any collision coordinates per day
                const coordCounts = new Map<string, number>();
                const spreadPlaces = updatedPlaces.map((p) => {
                  if (typeof p.latitude !== "number" || typeof p.longitude !== "number" || (p.latitude === 0 && p.longitude === 0)) {
                    return p;
                  }
                  const key = `${p.latitude.toFixed(4)},${p.longitude.toFixed(4)}`;
                  const count = coordCounts.get(key) || 0;
                  coordCounts.set(key, count + 1);

                  if (count > 0) {
                    const angle = ((count * 60) % 360) * (Math.PI / 180);
                    const radiusKm = 0.15 * count;
                    const latOffset = (radiusKm / 111) * Math.cos(angle);
                    const lngOffset = (radiusKm / (111 * Math.cos(p.latitude * Math.PI / 180))) * Math.sin(angle);
                    return {
                      ...p,
                      latitude: p.latitude + latOffset,
                      longitude: p.longitude + lngOffset,
                    };
                  }
                  return p;
                });

                return { ...day, places: spreadPlaces };
              })
            );
            setDays(updatedDays);
          })();
        }
        return;
      }
      setDays([]);
    } catch {} finally {
      setGenerating(false);
      setLoading(false);
    }
  }

  async function handleInitialGenerate() {
    if (generating) return;
    setGenerating(true);
    setGenError("");
    try {
      const m = (trip.metadata ?? {}) as Record<string, unknown>;
      const daysCount = trip.startDate && trip.endDate
        ? Math.max(Math.round((new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) / 86400000) + 1, 1)
        : ((m.days as number) || 3);
      const dietary = m.dietary_needs as string | undefined;

      // Use the full set of inputs the traveler chose during creation so the
      // auto/manual plan matches the create-flow quality (pace, transport, etc.).
      const plan = await api.generateTripPlan({
        destination: trip.location,
        durationDays: daysCount,
        groupSize: trip.memberIds?.length || (m.traveler_count as number) || 1,
        budgetMode: (m.budget_mode as string) || "per_person",
        budgetAmount: trip.estimatedCost || (m.per_person_cost as number) || 15000,
        currency: trip.budgetCurrency || (m.budget_currency as string) || "INR",
        vibe: (m.trip_type as string) || (m.vibe as string) || "Balanced",
        pace: (m.pace as string) || undefined,
        transportPreference: (m.transport_preference as string) || undefined,
        dietaryNeeds: dietary && dietary !== "None / Flexible" ? dietary : undefined,
        customIntent: (m.custom_intent as string) || undefined,
        startDate: trip.startDate,
        endDate: trip.endDate,
      });

      // Save extras to DB
      await api.persistTripExtras(tripId, {
        plan,
        location: trip.location,
      });

      await loadPlan();
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Couldn't generate plan.");
    } finally {
      setGenerating(false);
    }
  }

  const handleTweakDay = async () => {
    if (!tweakPrompt.trim()) return;
    const currentDay = days[selectedDayIndex];
    if (!currentDay) return;

    setTweaking(true);
    try {
      const updatedDay = await api.tweakSingleDay({
        destination: trip.location,
        dayNumber: currentDay.dayNumber,
        currentDayTitle: currentDay.summary || `Day ${currentDay.dayNumber}`,
        userTweakIntent: tweakPrompt.trim(),
        currency: trip.budgetCurrency || "INR",
      });

      if (updatedDay?.activities) {
        // Map activities to places
        const newPlaces: TripPlace[] = updatedDay.activities.map((a, idx) => ({
          id: `tweaked-${Date.now()}-${idx}`,
          name: a.name || "Place",
          type: a.type || "Attraction",
          arrivalTime: a.start_time || "09:00 AM",
          aiInsight: a.ai_insight || "",
          description: a.how_to_reach || "",
          estimatedCost: a.estimated_cost_per_person || 0,
        }));

        setDays((prev) =>
          prev.map((d, i) =>
            i === selectedDayIndex
              ? {
                  ...d,
                  summary: updatedDay.day_title || d.summary,
                  places: newPlaces,
                }
              : d
          )
        );
      }
      setTweakModalOpen(false);
      setTweakPrompt("");
    } catch (err) {
      alert("Failed to tweak day: " + err);
    } finally {
      setTweaking(false);
    }
  };

  const handleMovePlace = async (fromIdx: number, toIdx: number) => {
    const currentDay = days[selectedDayIndex];
    if (!currentDay || toIdx < 0 || toIdx >= currentDay.places.length) return;

    const reordered = [...currentDay.places];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);

    setDays((prev) =>
      prev.map((d, i) => (i === selectedDayIndex ? { ...d, places: reordered } : d))
    );

    // Save order in background
    api.reorderPlanPlaces(currentDay.id, reordered.map((p) => p.id)).catch(() => {});
  };

  const handleDeletePlace = async (placeId: string) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === selectedDayIndex
          ? { ...d, places: d.places.filter((p) => p.id !== placeId) }
          : d
      )
    );
    try {
      await api.deletePlanPlace(placeId);
    } catch {}
  };

  const handleFetchAiSuggestions = async () => {
    setLoadingSuggestions(true);
    try {
      const currentDay = days[selectedDayIndex];
      const existing = currentDay?.places.map((p) => p.name) || [];
      const suggestions = await api.getAIPlaceSuggestions(
        trip.location,
        currentDay?.dayNumber || 1,
        existing
      );
      setAiSuggestions(suggestions);
    } catch {} finally {
      setLoadingSuggestions(false);
    }
  };

  const handleAddPlace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeName.trim()) return;
    const currentDay = days[selectedDayIndex];
    if (!currentDay) return;

    try {
      const created = await api.addPlaceToDay(currentDay.id, tripId, {
        name: placeName.trim(),
        type: placeType,
        arrivalTime: placeTime,
        aiInsight: placeInsight.trim(),
        description: placeTransit.trim(),
        estimatedCost: parseFloat(placeCost) || 0,
      });

      setDays((prev) =>
        prev.map((d, i) =>
          i === selectedDayIndex ? { ...d, places: [...d.places, created] } : d
        )
      );

      setPlaceName("");
      setPlaceInsight("");
      setPlaceTransit("");
      setPlaceCost("");
      setAddPlaceModalOpen(false);
    } catch (err) {
      alert("Failed to add place: " + err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 py-8 max-w-4xl" aria-busy="true">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  // ─── Empty State: No plan generated yet ───
  if (days.length === 0) {
    return (
      <div className="text-center py-16 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-3xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto mb-4 shadow-xs">
          <MapIcon size={32} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">No Itinerary Created Yet</h3>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">
          {canEdit
            ? "Let Mochi AI create a geographically cohesive, day-by-day itinerary with verified local transit and insider food spots."
            : "The trip organizer has not created an itinerary yet."}
        </p>
        {genError && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
            {genError}
          </div>
        )}
        {canEdit && (
          <button
            onClick={handleInitialGenerate}
            disabled={generating}
            className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 disabled:opacity-60 transition-all shadow-xs"
          >
            {generating ? (
              <>
                <Loader2 size={16} className="animate-spin text-sky-400" />
                Mochi is building your plan...
              </>
            ) : (
              <>
                <Sparkles size={16} className="text-sky-400" />
                Build Itinerary with Mochi 🚀
              </>
            )}
          </button>
        )}
      </div>
    );
  }

  const currentDay = days[selectedDayIndex] || days[0];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Plan Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        {/* Day Selector Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {days.map((day, idx) => (
            <button
              key={day.id || idx}
              onClick={() => setSelectedDayIndex(idx)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedDayIndex === idx
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Day {day.dayNumber || idx + 1}
            </button>
          ))}
        </div>

        {/* Admin Action Buttons */}
        {canEdit && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setTweakModalOpen(true)}
              className="text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5"
            >
              <Edit3 size={13} /> Customize Day {currentDay.dayNumber}
            </button>
            <button
              onClick={() => setRegenModalOpen(true)}
              className="text-xs font-bold text-sky-900 bg-sky-50 border border-sky-200/70 hover:bg-sky-100 px-3 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5"
            >
              <Sparkles size={13} className="text-sky-600" /> Regenerate All
            </button>
          </div>
        )}
      </div>

      {/* Day Overview Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
              Day {currentDay.dayNumber}
            </span>
            <h3 className="font-bold text-slate-900 text-lg">
              {currentDay.summary || `Exploration & Landmarks`}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {currentDay.places.length} stops planned · Geographically clustered routes
          </p>
        </div>
        {canEdit && (
          <button
            onClick={() => setAddPlaceModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-2xs"
          >
            <Plus size={14} /> Add Place
          </button>
        )}
      </div>

      {/* Interactive Route Map for the Day */}
      <TripMap
        location={trip.location}
        places={currentDay.places}
        dayNumber={currentDay.dayNumber}
        tripId={tripId}
        onSelectPlace={(place) => {
          setSelectedPlace(place);
          setDetailModalOpen(true);
        }}
      />

      {/* Activities Timeline */}
      <div className="space-y-3">
        {currentDay.places.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-slate-400">
            <Compass size={28} className="mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">No stops on this day</p>
            <p className="text-xs text-slate-400 mt-0.5">Click &ldquo;Add Place&rdquo; to add attractions or restaurants.</p>
          </div>
        ) : (
          currentDay.places.map((place, idx) => {
            const isInvalidImg = isInvalidPhotoUrl(place.imageUrl);
            const fallbackImg = `https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=500&auto=format&fit=crop&q=80`;
            const placeImg = !isInvalidImg && place.imageUrl ? env.resolveMediaUrl(place.imageUrl) : fallbackImg;
            const displayName = place.name.replace(/^[0-9]+\.\s*/, "");

            return (
              <div
                key={place.id || idx}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs hover:border-blue-200 hover:shadow-sm transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    onClick={() => {
                      setSelectedPlace(place);
                      setDetailModalOpen(true);
                    }}
                    className="flex items-start gap-3.5 flex-1 min-w-0 cursor-pointer group"
                  >
                    {/* Number Badge or Place Photo */}
                    <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-slate-900 shrink-0 shadow-2xs">
                      <img
                        src={placeImg}
                        alt={displayName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.src = fallbackImg;
                        }}
                      />
                      <span className="absolute top-1 left-1 w-5 h-5 rounded-lg bg-black/60 backdrop-blur-xs text-white text-[10px] font-extrabold grid place-items-center">
                        {idx + 1}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h4 className="font-bold text-slate-900 text-base truncate group-hover:text-blue-600 transition-colors">
                          {displayName}
                        </h4>
                        {place.type && (
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                            {place.type}
                          </span>
                        )}
                      </div>

                      {/* Time & Cost Meta */}
                      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500">
                        {place.arrivalTime && (
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <Clock size={12} className="text-slate-400" /> {place.arrivalTime}
                          </span>
                        )}
                        {place.estimatedCost !== undefined && place.estimatedCost > 0 && (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                            <DollarSign size={12} className="text-emerald-500" /> {trip.budgetCurrency} {place.estimatedCost}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Reorder & Delete Controls */}
                  {canEdit && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleMovePlace(idx, idx - 1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => handleMovePlace(idx, idx + 1)}
                        disabled={idx === currentDay.places.length - 1}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        onClick={() => handleDeletePlace(place.id)}
                        className="p-1.5 rounded-lg text-slate-300 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete activity"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Transit Directions */}
                {place.description && (
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs text-slate-600 flex items-start gap-2">
                    <Navigation size={13} className="text-blue-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{place.description}</span>
                  </div>
                )}

                {/* Mochi AI Insider Insight */}
                {place.aiInsight && (
                  <div className="bg-indigo-50/70 border border-indigo-100/80 rounded-xl p-2.5 text-xs text-indigo-950 flex items-start gap-2">
                    <Sparkles size={13} className="text-indigo-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">{place.aiInsight}</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ─── Modals ─── */}

      {/* Location Details Modal */}
      <PlaceDetailModal
        place={selectedPlace}
        tripLocation={trip.location}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
      />

      {/* 1. Regenerate Whole Itinerary Modal */}
      <RegeneratePlanModal
        trip={trip}
        isOpen={regenModalOpen}
        onClose={() => setRegenModalOpen(false)}
        onPlanGenerated={loadPlan}
      />

      {/* 2. Single Day Customization Modal */}
      {tweakModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Edit3 size={18} className="text-blue-600" />
                Customize Day {currentDay.dayNumber}
              </h3>
              <button onClick={() => setTweakModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Tell Mochi what to adjust specifically for this day (e.g., &ldquo;Replace museums with beach cafes and sunset viewpoints&rdquo;).
            </p>
            <textarea
              rows={3}
              value={tweakPrompt}
              onChange={(e) => setTweakPrompt(e.target.value)}
              placeholder="e.g. More relaxed pace, add a traditional food tasting in the afternoon..."
              className="w-full p-3 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTweakModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleTweakDay}
                disabled={tweaking || !tweakPrompt.trim()}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                {tweaking ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                {tweaking ? "Tweaking Day..." : "Update Day"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Add Place Modal with AI suggestions */}
      {addPlaceModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                Add Stop to Day {currentDay.dayNumber}
              </h3>
              <button onClick={() => setAddPlaceModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            {/* AI Place suggestions button */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-sky-600" /> Mochi Place Suggestions
                </span>
                <button
                  type="button"
                  onClick={handleFetchAiSuggestions}
                  disabled={loadingSuggestions}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  {loadingSuggestions ? "Finding gems..." : "Suggest 4 Places"}
                </button>
              </div>

              {aiSuggestions.length > 0 && (
                <div className="space-y-1.5 mt-2">
                  {aiSuggestions.map((sug, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setPlaceName(sug.name);
                        setPlaceType(sug.type || "Attraction");
                        setPlaceInsight(sug.ai_insight || "");
                      }}
                      className="w-full text-left p-2 rounded-xl bg-white border border-slate-200/70 hover:border-blue-400 transition-colors flex items-center justify-between text-xs"
                    >
                      <div className="truncate mr-2">
                        <span className="font-bold text-slate-900">{sug.name}</span>
                        <span className="text-slate-400 ml-1.5">({sug.type})</span>
                      </div>
                      <span className="text-blue-600 font-semibold text-[11px] shrink-0">Use →</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Manual Form */}
            <form onSubmit={handleAddPlace} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Place Name</label>
                <input
                  type="text"
                  required
                  value={placeName}
                  onChange={(e) => setPlaceName(e.target.value)}
                  placeholder="e.g. Hadimba Temple, Cafe 1947"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Type</label>
                  <select
                    value={placeType}
                    onChange={(e) => setPlaceType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white"
                  >
                    {["Attraction", "Nature", "Cafe", "Restaurant", "Temple", "Viewpoint", "Shopping"].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Arrival Time</label>
                  <input
                    type="text"
                    value={placeTime}
                    onChange={(e) => setPlaceTime(e.target.value)}
                    placeholder="e.g. 09:30 AM"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">How to Reach (Transit Directions)</label>
                <input
                  type="text"
                  value={placeTransit}
                  onChange={(e) => setPlaceTransit(e.target.value)}
                  placeholder="e.g. 10 min walk or taxi via Mall Road (₹150)"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mochi Insider Tip / Why Visit</label>
                <textarea
                  rows={2}
                  value={placeInsight}
                  onChange={(e) => setPlaceInsight(e.target.value)}
                  placeholder="e.g. Best photo spot is near the pine grove; order apple crumble..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Estimated Cost ({trip.budgetCurrency})</label>
                <input
                  type="number"
                  value={placeCost}
                  onChange={(e) => setPlaceCost(e.target.value)}
                  placeholder="e.g. 50"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddPlaceModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
                >
                  Save Stop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
