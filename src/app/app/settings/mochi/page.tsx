"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, Info } from "lucide-react";

/**
 * Mochi settings.
 *
 * Flutter parity: mochi_settings_screen.dart. Values persist through
 * MochiSettingsController to SharedPreferences under the exact keys below
 * (mochi_settings_controller.dart:12-19), so the web mirrors those keys in
 * localStorage rather than inventing database columns.
 *
 * Voice-specific controls ("Tap to talk", "Voice responses") and the on-screen
 * companion's size/position/animation are native-only concerns, so only the
 * settings that are meaningful on web are surfaced here.
 */

const KEYS = {
  enabled: "mochi.enabled",
  voice: "mochi.voiceResponsesEnabled",
  personalization: "mochi.personalizationEnabled",
} as const;

function readBool(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  const v = localStorage.getItem(key);
  return v === null ? fallback : v === "true";
}

export default function MochiSettingsPage() {
  const [enabled, setEnabled] = useState(true);
  const [voice, setVoice] = useState(false);
  const [personalization, setPersonalization] = useState(true);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    setEnabled(readBool(KEYS.enabled, true));
    setVoice(readBool(KEYS.voice, false));
    setPersonalization(readBool(KEYS.personalization, true));
  }, []);

  // Flutter saves immediately on change.
  function persist(key: string, value: boolean, apply: (v: boolean) => void) {
    apply(value);
    localStorage.setItem(key, String(value));
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/app/settings" aria-label="Back to settings" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Mochi</h1>
      </div>

      <div className="space-y-6">
        <Card title="Mochi">
          <Toggle
            label="Enable Mochi"
            desc="Your travel companion can plan trips, answer questions and build itineraries."
            checked={enabled}
            onChange={(v) => persist(KEYS.enabled, v, setEnabled)}
          />
        </Card>

        <Card title="Voice" dimmed={!enabled}>
          <Toggle
            label="Voice responses"
            desc="Read Mochi's travel response aloud."
            checked={voice}
            disabled={!enabled}
            onChange={(v) => persist(KEYS.voice, v, setVoice)}
          />
        </Card>

        <Card title="Memory" dimmed={!enabled}>
          <Toggle
            label="Personalization"
            desc="Let Mochi remember your travel style to make better suggestions."
            checked={personalization}
            disabled={!enabled}
            onChange={(v) => persist(KEYS.personalization, v, setPersonalization)}
          />
          <button
            disabled={!enabled}
            onClick={() => {
              localStorage.removeItem("mochi.memory");
              setCleared(true);
              setTimeout(() => setCleared(false), 2500);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={14} /> Clear Mochi memory
          </button>
          {cleared && <p role="status" className="text-sm text-emerald-600">Mochi memory cleared on this device.</p>}
        </Card>

        <Card title="Privacy">
          <div className="flex gap-3">
            <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-600">
              Mochi can access the trip you have open — its destination, dates, budget and
              members — so it can answer in context. It never reads your private messages.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Card({ title, children, dimmed }: { title: string; children: React.ReactNode; dimmed?: boolean }) {
  return (
    <section className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 transition-opacity ${dimmed ? "opacity-55" : ""}`}>
      <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">{title}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Toggle({ label, desc, checked, onChange, disabled }: {
  label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-900">{label}</p>
        {desc && <p className="text-xs text-slate-500 mt-0.5">{desc}</p>}
      </div>
      <button
        role="switch" aria-checked={checked} aria-label={label} disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full shrink-0 relative transition-colors disabled:cursor-not-allowed ${checked ? "bg-slate-900" : "bg-slate-200"}`}
      >
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}
