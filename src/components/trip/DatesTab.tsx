"use client";

import { useState } from "react";
import { Calendar, Clock, Edit2, Check, AlertCircle } from "lucide-react";
import { type Trip, api } from "@/lib/api/client";

interface DatesTabProps {
  trip: Trip;
  canEdit: boolean;
  onSaved: () => void;
}

export function DatesTab({ trip, canEdit, onSaved }: DatesTabProps) {
  const [editing, setEditing] = useState(false);
  const [start, setStart] = useState(trip.startDate ? String(trip.startDate).slice(0, 10) : "");
  const [end, setEnd] = useState(trip.endDate ? String(trip.endDate).slice(0, 10) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const duration = trip.startDate && trip.endDate
    ? Math.max(Math.round((new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) / 86400000) + 1, 1)
    : (trip.metadata?.days as number) || null;

  const nights = duration && duration > 1 ? duration - 1 : 0;

  async function save() {
    if (!start || !end) {
      setError("Please choose both a start date and an end date.");
      return;
    }
    if (new Date(end) < new Date(start)) {
      setError("The end date must be on or after the start date.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api.updateTripDates(trip.id, start, end);
      setEditing(false);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update trip dates.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar size={20} className="text-blue-600" />
            <h3 className="font-bold text-slate-900 text-base">Date Coordination</h3>
          </div>
          {canEdit && !editing && (
            <button
              onClick={() => setEditing(true)}
              className="text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5"
            >
              <Edit2 size={13} /> {trip.startDate ? "Change Dates" : "Set Dates"}
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-2">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        {editing ? (
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="dt-start" className="block text-xs font-semibold text-slate-600 mb-1">
                  Start Date
                </label>
                <input
                  id="dt-start"
                  type="date"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
              <div>
                <label htmlFor="dt-end" className="block text-xs font-semibold text-slate-600 mb-1">
                  End Date
                </label>
                <input
                  id="dt-end"
                  type="date"
                  value={end}
                  min={start}
                  onChange={(e) => setEnd(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setError("");
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                {saving ? "Saving..." : <><Check size={14} /> Save Dates</>}
              </button>
            </div>
          </div>
        ) : trip.startDate ? (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Departure Date</p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {new Date(trip.startDate).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Return Date</p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {trip.endDate
                    ? new Date(trip.endDate).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Single day trip"}
                </p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Duration</p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {duration} Days ({nights} Nights)
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <Clock size={32} className="text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-800">Flexible Season</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Exact dates have not been locked in yet. Admins can lock in dates anytime.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
