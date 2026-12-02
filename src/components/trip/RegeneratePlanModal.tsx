"use client";

import { useState, useEffect } from "react";
import { Sparkles, X, Loader2, CheckCircle2, MapPin, Compass, Utensils, Zap } from "lucide-react";
import { type Trip, type AiTripPlan, api } from "@/lib/api/client";

interface RegeneratePlanModalProps {
  trip: Trip;
  isOpen: boolean;
  onClose: () => void;
  onPlanGenerated: (plan: AiTripPlan) => void;
}

const QUICK_CHIPS = [
  {
    label: "🍝 More Food & Cafes",
    prompt: "Focus heavily on iconic local culinary spots, pastry cafes, and specialty dining.",
  },
  {
    label: "🧘 Relaxed & Slow Travel",
    prompt: "Keep a relaxed pace with maximum 3 unhurried stops per day and later morning starts.",
  },
  {
    label: "🏃 Action-Packed Sightseeing",
    prompt: "Pack the days with top landmarks, efficient routes, and comprehensive exploration.",
  },
  {
    label: "🌿 Nature & Scenic Views",
    prompt: "Prioritize scenic parks, viewpoints, coastal walks, and natural wonders.",
  },
  {
    label: "🏛️ Art, History & Museums",
    prompt: "Focus on world-class museums, historical palaces, and heritage architecture.",
  },
  {
    label: "🛍️ Shopping & Nightlife",
    prompt: "Include local artisan markets, chic shopping districts, and evening lounges.",
  },
  {
    label: "🌅 Sunset & Golden Hour",
    prompt: "Structure each late afternoon around the best sunset photography viewpoints.",
  },
  {
    label: "💰 Budget Friendly",
    prompt: "Focus on free-entry landmarks, scenic walks, and great-value authentic eateries.",
  },
];

const VIBES = ["Balanced", "Relaxed", "Adventure", "Culture", "Party", "Romantic", "Foodie"];

const GENERATION_STEPS = [
  { icon: Compass, label: "Analyzing travel vibe & priorities..." },
  { icon: MapPin, label: "Optimizing geo-corridors & landmark routes..." },
  { icon: Utensils, label: "Selecting authentic local dining & hidden gems..." },
  { icon: Zap, label: "Balancing daily timings & transit paths..." },
];

export function RegeneratePlanModal({
  trip,
  isOpen,
  onClose,
  onPlanGenerated,
}: RegeneratePlanModalProps) {
  const [selectedVibe, setSelectedVibe] = useState<string>(
    (trip.metadata?.vibe as string) || (trip.metadata?.trip_type as string) || "Balanced"
  );
  const [budgetAmount, setBudgetAmount] = useState<number>(trip.estimatedCost || 15000);
  const [selectedChips, setSelectedChips] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading && !isCompleted) {
      interval = setInterval(() => {
        setCurrentStepIdx((prev) => (prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev));
      }, 2200);
    }
    return () => clearInterval(interval);
  }, [loading, isCompleted]);

  if (!isOpen) return null;

  const toggleChip = (chip: typeof QUICK_CHIPS[number]) => {
    setSelectedChips((prev) => {
      const next = new Set(prev);
      if (next.has(chip.label)) {
        next.delete(chip.label);
      } else {
        next.add(chip.label);
      }
      return next;
    });
  };

  const handleRegenerate = async () => {
    setLoading(true);
    setCurrentStepIdx(0);
    setIsCompleted(false);
    setError("");

    const chipPrompts = QUICK_CHIPS.filter((c) => selectedChips.has(c.label))
      .map((c) => c.prompt)
      .join(" ");

    const combinedIntent = [
      chipPrompts,
      feedback.trim(),
    ].filter(Boolean).join("\n- ");

    try {
      const days = trip.startDate && trip.endDate
        ? Math.max(Math.round((new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) / 86400000) + 1, 1)
        : ((trip.metadata?.days as number) || 3);

      const plan = await api.generateTripPlan({
        destination: trip.location,
        durationDays: days,
        groupSize: trip.memberIds?.length || 1,
        budgetMode: (trip.metadata?.budget_mode as string) || "per_person",
        budgetAmount,
        currency: trip.budgetCurrency || "INR",
        vibe: selectedVibe,
        customIntent: combinedIntent || undefined,
        startDate: trip.startDate,
        endDate: trip.endDate,
      });

      // Persist plan in DB and wait for completion
      await api.persistTripExtras(trip.id, {
        plan,
        location: trip.location,
        tripMetadata: {
          ...trip.metadata,
          vibe: selectedVibe,
          estimated_cost: budgetAmount,
        },
      });

      // Show completed animation step
      setIsCompleted(true);
      await new Promise((r) => setTimeout(r, 900));

      onPlanGenerated(plan);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to regenerate plan with Mochi.");
      setLoading(false);
      setIsCompleted(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5 transition-all">
        {loading ? (
          /* Proper Animated Generation Screen */
          <div className="py-8 px-4 flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in-95 duration-300">
            {isCompleted ? (
              <div className="relative">
                <div className="w-20 h-20 rounded-3xl bg-emerald-500 text-white grid place-items-center shadow-xl shadow-emerald-500/30 animate-in zoom-in-75 duration-300">
                  <CheckCircle2 size={42} className="stroke-[2.5]" />
                </div>
              </div>
            ) : (
              <div className="relative">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-sky-500 to-indigo-600 text-white grid place-items-center shadow-xl shadow-sky-500/25 animate-pulse">
                  <Sparkles size={36} className="animate-spin" style={{ animationDuration: "8s" }} />
                </div>
                <div className="absolute -inset-2 rounded-3xl bg-sky-400/20 animate-ping pointer-events-none" />
              </div>
            )}

            <div className="space-y-1.5 max-w-sm">
              <h3 className="font-bold text-slate-900 text-lg sm:text-xl">
                {isCompleted
                  ? "Itinerary Ready!"
                  : "Mochi is Crafting Your Itinerary..."}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                {isCompleted
                  ? "Finalizing routes & applying your brand-new plan..."
                  : `Tailoring custom stops, dining & timings for ${trip.location}`}
              </p>
            </div>

            {/* Step-by-step progress checklist */}
            {!isCompleted && (
              <div className="w-full max-w-sm bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left space-y-3">
                {GENERATION_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const isDone = idx < currentStepIdx;
                  const isCurrent = idx === currentStepIdx;

                  return (
                    <div
                      key={idx}
                      className={`flex items-center gap-3 text-xs transition-all duration-300 ${
                        isCurrent
                          ? "text-slate-900 font-bold translate-x-1"
                          : isDone
                          ? "text-emerald-600 font-medium"
                          : "text-slate-400 opacity-60"
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-lg grid place-items-center shrink-0 transition-colors ${
                          isDone
                            ? "bg-emerald-100 text-emerald-600"
                            : isCurrent
                            ? "bg-sky-100 text-sky-600 animate-pulse"
                            : "bg-slate-200/60 text-slate-400"
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 size={14} />
                        ) : isCurrent ? (
                          <Loader2 size={13} className="animate-spin text-sky-600" />
                        ) : (
                          <Icon size={13} />
                        )}
                      </div>
                      <span className="truncate">{step.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Normal Configuration Form */
          <>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Regenerate Itinerary with Mochi</h3>
                  <p className="text-xs text-slate-500">Fine-tune your travel vibe, budget, and custom preferences</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3.5 leading-relaxed font-medium">
                {error}
              </div>
            )}

            {/* Vibe Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Trip Vibe &amp; Atmosphere
              </label>
              <div className="flex flex-wrap gap-2">
                {VIBES.map((vibe) => {
                  const selected = selectedVibe === vibe;
                  return (
                    <button
                      key={vibe}
                      type="button"
                      onClick={() => setSelectedVibe(vibe)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        selected
                          ? "bg-slate-900 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {vibe}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Style Chips */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Quick Adjustments &amp; Priorities
              </label>
              <div className="flex flex-wrap gap-2">
                {QUICK_CHIPS.map((chip) => {
                  const active = selectedChips.has(chip.label);
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => toggleChip(chip)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition-all ${
                        active
                          ? "bg-sky-50 border-sky-300 text-sky-950 font-semibold shadow-2xs"
                          : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Directives */}
            <div>
              <label htmlFor="regen-feedback" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Custom Directives for Mochi (Optional)
              </label>
              <textarea
                id="regen-feedback"
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="e.g. Include a sunset boat cruise on Day 2, focus on vegetarian local spots, avoid steep treks..."
                className="w-full p-3 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            {/* Submit Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRegenerate}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 inline-flex items-center gap-2 shadow-xs transition-colors"
              >
                <Sparkles size={15} className="text-sky-400" />
                Regenerate Itinerary 🚀
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
