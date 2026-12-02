"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Wallet, Plus, Trash2, ArrowRight, User, CheckCircle2, AlertCircle,
  Receipt, DollarSign, PieChart
} from "lucide-react";
import { type Trip, type UserProfile, type TripExpense, api } from "@/lib/api/client";

interface ExpensesTabProps {
  tripId: string;
  trip: Trip;
  members: UserProfile[];
  me: string | null;
}

const CATEGORIES = ["food", "transport", "stay", "activities", "shopping", "other"];

export function ExpensesTab({ tripId, trip, members, me }: ExpensesTabProps) {
  const [expenses, setExpenses] = useState<TripExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");
  const [paidBy, setPaidBy] = useState(me || "");
  const [splitType, setSplitType] = useState("equal");
  const currency = trip.budgetCurrency || "INR";

  const load = useCallback(() => {
    api.getExpenses(tripId)
      .then(setExpenses)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load expenses."))
      .finally(() => setLoading(false));
  }, [tripId]);

  useEffect(load, [load]);

  const total = expenses.reduce((s, e) => s + (e.amount || 0), 0);
  const memberList = members.length > 0 ? members : [{ uid: me || "me", displayName: "You", username: "you" } as UserProfile];
  const memberIds = memberList.map((m) => m.uid);

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !amount || !me) return;
    setSaving(true);
    setError("");
    try {
      await api.addExpense({
        tripId,
        title: title.trim(),
        amount: parseFloat(amount) || 0,
        currency,
        category,
        paidBy: paidBy || me,
        splitType,
        splitAmongUserIds: memberIds,
      });
      setTitle("");
      setAmount("");
      setOpen(false);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not add expense.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteExpense(id: string) {
    try {
      await api.deleteExpense(id);
      load();
    } catch {
      setError("Could not delete expense.");
    }
  }

  // ─── Settlement Balances Calculation ───
  // Calculate how much each member paid vs their fair share
  const balances: Record<string, number> = {};
  for (const m of memberList) balances[m.uid] = 0;

  for (const exp of expenses) {
    const cost = exp.amount || 0;
    const payer = exp.paidBy;
    const splitCount = memberList.length || 1;
    const perPerson = cost / splitCount;

    if (balances[payer] !== undefined) {
      balances[payer] += cost;
    }
    for (const m of memberList) {
      if (balances[m.uid] !== undefined) {
        balances[m.uid] -= perPerson;
      }
    }
  }

  if (loading) {
    return (
      <div className="space-y-3 py-6 max-w-4xl" aria-busy="true">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Group Expenses &amp; Splits</h3>
          <p className="text-xs text-slate-500">
            {expenses.length === 0 ? "No expenses recorded yet" : `${expenses.length} expenses · ${currency} ${total.toLocaleString()} total`}
          </p>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all inline-flex items-center gap-1.5 shadow-2xs"
        >
          <Plus size={14} /> {open ? "Cancel" : "Add Expense"}
        </button>
      </div>

      {/* Add Expense Form */}
      {open && (
        <form onSubmit={handleAddExpense} className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <h4 className="font-bold text-slate-900 text-sm">Record New Expense</h4>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="ex-title" className="block text-xs font-bold text-slate-700 mb-1">
                Description / Title
              </label>
              <input
                id="ex-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Squad dinner at beach shack, Jeep rental"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
            <div>
              <label htmlFor="ex-amount" className="block text-xs font-bold text-slate-700 mb-1">
                Amount ({currency})
              </label>
              <input
                id="ex-amount"
                type="number"
                min="0"
                step="any"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 2400"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
            <div>
              <label htmlFor="ex-cat" className="block text-xs font-bold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="ex-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white capitalize"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ex-payer" className="block text-xs font-bold text-slate-700 mb-1">
                Paid By
              </label>
              <select
                id="ex-payer"
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white"
              >
                {memberList.map((m) => (
                  <option key={m.uid} value={m.uid}>
                    {m.displayName || m.username || m.uid} {m.uid === me ? "(You)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim() || !amount}
              className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Expense"}
            </button>
          </div>
        </form>
      )}

      {/* Settlement Balances Card */}
      {memberList.length > 1 && expenses.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
            <PieChart size={16} className="text-blue-600" />
            Squad Balance &amp; Settlement
          </h4>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {memberList.map((m) => {
              const bal = Math.round(balances[m.uid] || 0);
              const getsBack = bal > 0;
              const owes = bal < 0;
              return (
                <div key={m.uid} className="bg-slate-50 p-3 rounded-xl flex items-center justify-between border border-slate-100">
                  <div className="truncate mr-2">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {m.displayName || m.username} {m.uid === me ? "(You)" : ""}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {getsBack ? "Gets back" : owes ? "Owes squad" : "Settled up"}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      getsBack ? "text-emerald-600" : owes ? "text-red-600" : "text-slate-500"
                    }`}
                  >
                    {getsBack ? `+${currency} ${bal}` : owes ? `-${currency} ${Math.abs(bal)}` : `${currency} 0`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Expenses List */}
      {expenses.length === 0 && !open ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <Wallet size={32} className="text-slate-300 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-slate-800">No expenses recorded yet</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Record squad spending above to split costs equally among travelers.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {expenses.map((exp) => {
            const payer = memberList.find((m) => m.uid === exp.paidBy);
            const canDelete = exp.paidBy === me || (trip.adminIds || []).includes(me || "");
            return (
              <div
                key={exp.id}
                className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-colors"
              >
                <div className="flex-1 min-w-0 mr-3">
                  <p className="text-sm font-bold text-slate-900 truncate">{exp.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    <span className="capitalize font-semibold text-slate-600">{exp.category}</span> · Paid by{" "}
                    <span className="font-semibold text-slate-700">{payer?.displayName || payer?.username || "Squad Member"}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-bold text-slate-900">
                    {exp.currency || currency} {exp.amount?.toLocaleString()}
                  </span>
                  {canDelete && (
                    <button
                      onClick={() => handleDeleteExpense(exp.id)}
                      aria-label="Delete expense"
                      className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
