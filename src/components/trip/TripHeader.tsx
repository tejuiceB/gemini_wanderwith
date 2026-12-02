"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, Share2, MoreHorizontal, MapPin, Calendar, Users, Wallet,
  Copy, Check, AlertCircle, RefreshCw, KeyRound, LogOut, CheckCircle2
} from "lucide-react";
import { type Trip, type UserProfile, api } from "@/lib/api/client";
import { getBestScenicCoverPhoto } from "@/lib/scenicPhotos";
import { env } from "@/lib/env";
import { ShareTripModal } from "./ShareTripModal";

export const TRIP_TABS = [
  { key: "overview", label: "Overview" },
  { key: "dates", label: "Dates" },
  { key: "budget", label: "Budget" },
  { key: "plan", label: "Plan" },
  { key: "links", label: "Links" },
  { key: "chat", label: "Chat" },
  { key: "polls", label: "Polls" },
  { key: "gallery", label: "Gallery" },
  { key: "reviews", label: "Reviews" },
  { key: "expenses", label: "Expenses" },
] as const;

export type TripTabKey = (typeof TRIP_TABS)[number]["key"];

interface TripHeaderProps {
  trip: Trip;
  members: UserProfile[];
  activeTab: TripTabKey;
  onTabChange: (tab: TripTabKey) => void;
  canEdit: boolean;
  me: string | null;
  onRefresh: () => void;
}

export function TripHeader({
  trip,
  members,
  activeTab,
  onTabChange,
  canEdit,
  me,
  onRefresh,
}: TripHeaderProps) {
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [fallbackCoverUrl, setFallbackCoverUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!trip.coverImageUrl && trip.location) {
      getBestScenicCoverPhoto(trip.location, api.landmarkPhoto).then((url) => {
        if (url) setFallbackCoverUrl(url);
      });
    }
  }, [trip.coverImageUrl, trip.location]);

  const displayCoverUrl = trip.coverImageUrl || fallbackCoverUrl;

  const status = trip.status || "planning";
  const statusColors: Record<string, string> = {
    planning: "bg-amber-50 text-amber-700 border-amber-200",
    confirmed: "bg-blue-50 text-blue-700 border-blue-200",
    ongoing: "bg-emerald-50 text-emerald-700 border-emerald-200",
    completed: "bg-slate-100 text-slate-700 border-slate-200",
    dead: "bg-red-50 text-red-600 border-red-200",
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({
          title: trip.name,
          text: `Join me on WanderWith for a trip to ${trip.location}!`,
          url,
        });
        return;
      } catch {}
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const copyJoinCode = () => {
    if (trip.joinCode && navigator.clipboard) {
      navigator.clipboard.writeText(trip.joinCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="bg-white border-b border-slate-200">
      {/* Cover Banner */}
      <div className="h-48 sm:h-64 lg:h-72 bg-gradient-to-br from-slate-800 to-slate-900 relative overflow-hidden">
        {displayCoverUrl ? (
          <img
            src={env.resolveMediaUrl(displayCoverUrl)}
            alt={trip.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600">
            <MapPin size={48} className="opacity-20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

        {/* Back Link Overlay on mobile */}
        <div className="absolute top-4 left-4 z-10">
          <Link
            href="/app/trips"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md text-white text-xs font-semibold hover:bg-black/60 transition-colors shadow-xs"
          >
            <ArrowLeft size={14} /> My Trips
          </Link>
        </div>

        {/* Cover text info */}
        <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6 flex items-end justify-between">
          <div className="text-white max-w-2xl">
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider mb-2 ${
                statusColors[status] || statusColors.planning
              }`}
            >
              {status}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight drop-shadow-sm line-clamp-1">
              {trip.name}
            </h1>
            <p className="text-sm text-slate-200 flex items-center gap-1.5 mt-1 font-medium drop-shadow-xs">
              <MapPin size={14} /> {trip.location}
            </p>
          </div>
        </div>
      </div>

      {/* Dead trip notice if applicable */}
      {status === "dead" && (
        <div className="bg-red-500 text-white px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2">
          <AlertCircle size={14} /> This trip was concluded because the creator left. It is now read-only.
        </div>
      )}

      {/* Trip Meta Header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Metadata badges */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600">
            {trip.startDate && (
              <span className="inline-flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70">
                <Calendar size={14} className="text-slate-500" />
                {new Date(trip.startDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
                {trip.endDate &&
                  ` – ${new Date(trip.endDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}`}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70">
              <Users size={14} className="text-slate-500" />
              {trip.memberIds?.length || members.length || 1} Travelers
            </span>
            {trip.estimatedCost ? (
              <span className="inline-flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70">
                <Wallet size={14} className="text-slate-500" />
                {trip.budgetCurrency} {trip.estimatedCost.toLocaleString()}
              </span>
            ) : null}
            {trip.joinCode && canEdit && (
              <button
                onClick={copyJoinCode}
                className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-200/70 font-semibold hover:bg-blue-100 transition-colors"
                title="Click to copy join code"
              >
                <KeyRound size={13} />
                Code: {trip.joinCode}
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {canEdit && (
              <button
                onClick={() => setShareModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
                title="Invite crew via link or QR code"
              >
                <Share2 size={14} className="text-blue-600" />
                <span>Invite Crew</span>
              </button>
            )}

            {/* Menu */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Trip actions"
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
              >
                <MoreHorizontal size={16} />
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-200/80 py-1.5 z-30"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onRefresh();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <RefreshCw size={14} className="text-slate-400" /> Refresh Trip Data
                  </button>
                  {trip.joinCode && canEdit && (
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        copyJoinCode();
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Copy size={14} className="text-slate-400" /> Copy Join Code
                    </button>
                  )}
                  {canEdit && (
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        setShareModalOpen(true);
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Share2 size={14} className="text-blue-600" /> Share & QR Code
                    </button>
                  )}
                  {me && trip.createdBy !== me && (
                    <button
                      onClick={async () => {
                        if (confirm("Are you sure you want to leave this trip?")) {
                          try {
                            await api.removeTripMember(trip.id, me);
                            window.location.href = "/app/trips";
                          } catch (e) {
                            alert("Could not leave trip: " + e);
                          }
                        }
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-slate-100 mt-1"
                    >
                      <LogOut size={14} /> Leave Trip
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 10 Tab Navigation Bar */}
        <div className="mt-4 border-t border-slate-100 pt-1 -mb-4">
          <div className="flex overflow-x-auto no-scrollbar gap-1 sm:gap-2">
            {TRIP_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => onTabChange(tab.key)}
                  className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap rounded-xl transition-all ${
                    active
                      ? "bg-slate-900 text-white shadow-xs scale-100"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Share & QR Modal - Owners & Admins only */}
      <ShareTripModal
        isOpen={shareModalOpen}
        trip={trip}
        canEdit={canEdit}
        onClose={() => setShareModalOpen(false)}
      />
    </div>
  );
}
