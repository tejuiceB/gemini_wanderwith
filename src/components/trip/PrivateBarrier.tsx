"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, KeyRound, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { api } from "@/lib/api/client";

interface PrivateBarrierProps {
  tripId: string;
  onUnlocked: () => void;
}

export function PrivateBarrier({ tripId, onUnlocked }: PrivateBarrierProps) {
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setVerifying(true);
    setError("");
    try {
      await api.joinTrip(code.trim().toUpperCase());
      onUnlocked();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid join code. Please verify with the trip organizer.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-10 max-w-md w-full shadow-lg text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
          <Lock size={32} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">Private Squad Expedition</h2>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-xs mx-auto">
            This trip is confidential and accessible only to invited squad members. Enter the 6-character invite code below to unlock.
          </p>
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2 text-left">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-3">
          <div className="relative">
            <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              required
              maxLength={12}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. WANDER"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-center font-mono font-bold text-sm tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={verifying || !code.trim()}
            className="w-full h-11 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-xs flex items-center justify-center gap-2"
          >
            {verifying ? <Loader2 size={15} className="animate-spin" /> : null}
            {verifying ? "Verifying Code..." : "Unlock Trip 🚀"}
          </button>
        </form>

        <div className="border-t border-slate-100 pt-4">
          <Link
            href="/app/trips"
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1.5"
          >
            <ArrowLeft size={13} /> Back to My Trips
          </Link>
        </div>
      </div>
    </div>
  );
}
