"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Monitor, Sun, Moon, Check } from "lucide-react";

/**
 * Appearance Theme.
 *
 * Flutter parity: preferences_section.dart opens a "Choose App Theme" sheet with
 * System Default / Light Mode / Dark Mode, persisted by ThemeProvider to
 * SharedPreferences under `theme_mode_preference` with the values
 * 'system' | 'light' | 'dark'. There is NO database column for this, so the web
 * stores it in localStorage under the same key rather than inventing a column.
 */

const STORAGE_KEY = "theme_mode_preference";

const OPTIONS = [
  { value: "system", label: "System Default", desc: "Match your device settings", icon: Monitor },
  { value: "light", label: "Light Mode", desc: "Always light theme", icon: Sun },
  { value: "dark", label: "Dark Mode", desc: "Always dark theme", icon: Moon },
] as const;

type ThemeMode = (typeof OPTIONS)[number]["value"];

export function applyTheme(mode: ThemeMode) {
  const dark = mode === "dark"
    || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export default function AppearancePage() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    if (stored === "light" || stored === "dark" || stored === "system") setMode(stored);
  }, []);

  // Flutter saves immediately on tap — no explicit Save button.
  function choose(next: ThemeMode) {
    setMode(next);
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-2">
        <Link href="/app/settings" aria-label="Back to settings" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Choose App Theme</h1>
      </div>
      <p className="text-sm text-slate-500 mb-8">This preference is stored on this device.</p>

      <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden" role="radiogroup" aria-label="App theme">
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            role="radio"
            aria-checked={mode === o.value}
            onClick={() => choose(o.value)}
            className="flex items-center gap-4 w-full px-4 py-4 hover:bg-slate-50 transition-colors text-left"
          >
            <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
              <o.icon size={18} className="text-slate-600" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-medium text-slate-900">{o.label}</span>
              <span className="block text-xs text-slate-500">{o.desc}</span>
            </span>
            {mode === o.value && <Check size={18} className="text-slate-900 shrink-0" />}
          </button>
        ))}
      </div>
    </div>
  );
}
