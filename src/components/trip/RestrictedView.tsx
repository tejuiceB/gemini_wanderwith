"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, UserPlus, MapPin, Calendar, Users, Wallet, ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { type Trip, type UserProfile, api } from "@/lib/api/client";
import { env } from "@/lib/env";
import { OverviewTab } from "./OverviewTab";
import { DatesTab } from "./DatesTab";
import { BudgetTab } from "./BudgetTab";
import { PlanTab } from "./PlanTab";
import { LinksTab } from "./LinksTab";

interface RestrictedViewProps {
  trip: Trip;
  members: UserProfile[];
  me: string | null;
  onJoined: () => void;
}

const GUEST_TABS = [
  { key: "overview", label: "Overview" },
  { key: "dates", label: "Dates" },
  { key: "budget", label: "Budget" },
  { key: "plan", label: "Itinerary Plan" },
  { key: "links", label: "Resources" },
] as const;

type GuestTabKey = (typeof GUEST_TABS)[number]["key"];

export function RestrictedView({ trip, members, me, onJoined }: RestrictedViewProps) {
  const [activeTab, setActiveTab] = useState<GuestTabKey>("overview");
  const [requesting, setRequesting] = useState(false);
  const [requested, setRequested] = useState(false);
  const [error, setError] = useState("");

  const handleRequestJoin = async () => {
    if (!me) {
      window.location.href = `/sign-in?redirect=/app/trips/${trip.id}`;
      return;
    }
    setRequesting(true);
    setError("");
    try {
      await api.requestToJoinTrip(trip.id);
      setRequested(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to request to join.");
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Cover Header */}
      <div className="h-48 sm:h-64 bg-slate-900 relative overflow-hidden">
        {trip.coverImageUrl && (
          <img
            src={env.resolveMediaUrl(trip.coverImageUrl)}
            alt={trip.name}
            className="w-full h-full object-cover opacity-80"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        <div className="absolute top-4 left-4">
          <Link
            href="/app/trips"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md text-white text-xs font-semibold hover:bg-black/60 transition-colors"
          >
            <ArrowLeft size={14} /> Back
          </Link>
        </div>

        <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6 text-white">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/80 text-white mb-2">
            Public Trip Preview
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight truncate">
            {trip.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1 font-medium flex items-center gap-1.5">
            <MapPin size={14} /> {trip.location}
          </p>
        </div>
      </div>

      {/* Guest Notice Banner with Join Request */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            <span className="font-bold text-slate-900">Guest View:</span> You are exploring this public expedition. Chat, polls, and expenses unlock when you join.
          </div>
          <div>
            {requested ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                <CheckCircle2 size={14} /> Join Request Sent
              </span>
            ) : (
              <button
                onClick={handleRequestJoin}
                disabled={requesting}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50 transition-all shadow-xs inline-flex items-center gap-1.5"
              >
                {requesting ? <Loader2 size={13} className="animate-spin" /> : <UserPlus size={14} />}
                {requesting ? "Sending Request..." : "Request to Join Squad 🚀"}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-xs px-4 py-1.5 text-center border-t border-red-100">
            {error}
          </div>
        )}

        {/* 5 Read-Only Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-100">
          <div className="flex gap-2 py-2 overflow-x-auto no-scrollbar">
            {GUEST_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  activeTab === tab.key
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Guest Tab Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "overview" && (
          <OverviewTab
            trip={trip}
            members={members}
            tripId={trip.id}
            canEdit={false}
            me={me}
            onRefresh={() => {}}
          />
        )}
        {activeTab === "dates" && <DatesTab trip={trip} canEdit={false} onSaved={() => {}} />}
        {activeTab === "budget" && (
          <BudgetTab trip={trip} canEdit={false} tripId={trip.id} onSaved={() => {}} />
        )}
        {activeTab === "plan" && <PlanTab tripId={trip.id} trip={trip} canEdit={false} />}
        {activeTab === "links" && (
          <LinksTab tripId={trip.id} trip={trip} me={me} canEdit={false} />
        )}
      </div>
    </div>
  );
}
