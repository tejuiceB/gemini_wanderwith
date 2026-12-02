"use client";

import { useEffect, useState } from "react";
import {
  Wallet, TrendingUp, AlertCircle, Edit2, Check, DollarSign,
  Utensils, Car, Building2, Compass, ShoppingBag, Plus, Trash2,
  Users, User, ArrowRightLeft, Sparkles
} from "lucide-react";
import { type Trip, type TripExpense, api } from "@/lib/api/client";

interface BudgetTabProps {
  trip: Trip;
  canEdit: boolean;
  tripId: string;
  onSaved: () => void;
}

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AUD", "CAD", "SGD", "AED", "JPY", "THB", "MYR", "NZD", "CHF", "ZAR"];

const CATEGORY_META: Record<string, { label: string; icon: typeof Utensils; color: string; bg: string }> = {
  stay: { label: "Stay & Hotels", icon: Building2, color: "text-indigo-600", bg: "bg-indigo-50" },
  food: { label: "Food & Dining", icon: Utensils, color: "text-amber-600", bg: "bg-amber-50" },
  transport: { label: "Transport & Flights", icon: Car, color: "text-blue-600", bg: "bg-blue-50" },
  activities: { label: "Activities & Tours", icon: Compass, color: "text-emerald-600", bg: "bg-emerald-50" },
  shopping: { label: "Shopping & Souvenirs", icon: ShoppingBag, color: "text-pink-600", bg: "bg-pink-50" },
  other: { label: "Miscellaneous", icon: Wallet, color: "text-purple-600", bg: "bg-purple-50" },
};

export function BudgetTab({ trip, canEdit, tripId, onSaved }: BudgetTabProps) {
  const [expenses, setExpenses] = useState<TripExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState(String(trip.estimatedCost || 15000));
  const [currency, setCurrency] = useState(trip.budgetCurrency || "INR");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"total_group" | "per_person">("total_group");

  useEffect(() => {
    loadExpenses();
  }, [tripId]);

  async function loadExpenses() {
    try {
      const data = await api.getExpenses(tripId);
      setExpenses(data || []);
    } catch {} finally {
      setLoading(false);
    }
  }

  const travelerCount = Number(trip.metadata?.traveler_count) || trip.memberIds?.length || 1;
  const rawBudget = (trip.estimatedCost ?? 0) > 0 ? (trip.estimatedCost as number) : 15000;
  const rawSpent = expenses.reduce((s, e) => s + (e.amount || 0), 0);

  const displayBudget = viewMode === "per_person" ? rawBudget / travelerCount : rawBudget;
  const displaySpent = viewMode === "per_person" ? rawSpent / travelerCount : rawSpent;
  const displayRemaining = displayBudget - displaySpent;
  const progress = displayBudget > 0 ? Math.min(displaySpent / displayBudget, 1) : 0;
  const cur = trip.budgetCurrency || "INR";

  // Category summary
  const categoryTotals: Record<string, number> = {};
  for (const exp of expenses) {
    const cat = (exp.category || "other").toLowerCase();
    categoryTotals[cat] = (categoryTotals[cat] || 0) + (exp.amount || 0);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      await api.updateTripBudget(tripId, parseFloat(amount) || 0, currency);
      setEditing(false);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update the budget.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-2">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* Top Header & View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">Budget Intelligence</h2>
          <p className="text-xs text-slate-500">
            {travelerCount} traveler{travelerCount === 1 ? "" : "s"} · Planned for {trip.location}
          </p>
        </div>

        {/* View Mode Pill */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode("total_group")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "total_group"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Users size={13} /> Group Total
          </button>
          <button
            type="button"
            onClick={() => setViewMode("per_person")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "per_person"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <User size={13} /> Per Person
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: viewMode === "per_person" ? "Budget (Per Person)" : "Total Budget",
            value: `${cur} ${Math.round(displayBudget).toLocaleString()}`,
            color: "text-slate-900",
          },
          {
            label: viewMode === "per_person" ? "Spent (Per Person)" : "Spent So Far",
            value: `${cur} ${Math.round(displaySpent).toLocaleString()}`,
            color: "text-slate-900",
          },
          {
            label: "Remaining",
            value: `${cur} ${Math.round(displayRemaining).toLocaleString()}`,
            color: displayRemaining < 0 ? "text-red-600 font-bold" : "text-emerald-600 font-bold",
          },
          {
            label: "Crew Members",
            value: `${travelerCount} Traveler${travelerCount === 1 ? "" : "s"}`,
            color: "text-slate-900",
          },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs">
            <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
            <p className={`text-lg sm:text-xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Spend Progress & Inline Edit */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-600" />
            <h3 className="font-bold text-slate-900 text-base">Budget Utilization</h3>
          </div>
          {canEdit && !editing && (
            <button
              onClick={() => setEditing(true)}
              className="text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5"
            >
              <Edit2 size={13} /> Edit Budget
            </button>
          )}
        </div>

        {editing ? (
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="bt-cur" className="block text-xs font-semibold text-slate-600 mb-1">
                  Currency
                </label>
                <select
                  id="bt-cur"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="bt-amt" className="block text-xs font-semibold text-slate-600 mb-1">
                  Total Budget Amount ({currency})
                </label>
                <input
                  id="bt-amt"
                  type="number"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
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
                {saving ? "Saving..." : <><Check size={14} /> Save Budget</>}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  displayRemaining < 0 ? "bg-red-500" : "bg-emerald-500"
                }`}
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-500 font-medium">
              <span>{Math.round(progress * 100)}% utilized</span>
              <span>
                {displayRemaining >= 0
                  ? `${cur} ${Math.round(displayRemaining).toLocaleString()} remaining`
                  : `Over budget by ${cur} ${Math.round(Math.abs(displayRemaining)).toLocaleString()}`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Spending Breakdown by Category */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-base">Category Breakdown</h3>
        {Object.keys(categoryTotals).length === 0 ? (
          <p className="text-xs text-slate-400 py-3">No expenses recorded yet. Go to the Expenses tab to log receipts.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3.5">
            {Object.entries(categoryTotals).map(([cat, amt]) => {
              const meta = CATEGORY_META[cat] || CATEGORY_META.other;
              const Icon = meta.icon;
              const catPct = rawSpent > 0 ? Math.round((amt / rawSpent) * 100) : 0;
              const displayAmt = viewMode === "per_person" ? amt / travelerCount : amt;

              return (
                <div key={cat} className="bg-slate-50 p-4 rounded-2xl border border-slate-100/80 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${meta.bg} ${meta.color} grid place-items-center shrink-0`}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 capitalize">{meta.label}</p>
                      <p className="text-[11px] text-slate-400 font-medium">{catPct}% of total expenditure</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {cur} {Math.round(displayAmt).toLocaleString()}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
