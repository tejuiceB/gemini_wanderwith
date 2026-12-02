"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Lock } from "lucide-react";
import { api, type Row } from "@/lib/api/client";

/**
 * Notification Preferences.
 *
 * Flutter parity: notification_preferences_screen.dart stores everything in
 * `profiles` — a JSONB `notification_prefs` column plus the scalar
 * `preferred_notification_language`. Saving is an explicit action, not
 * save-on-toggle. "Mentions" is locked ON and cannot be disabled.
 */

type Group = { title: string; items: Array<{ key: string; label: string; desc?: string; locked?: boolean }> };

const GROUPS: Group[] = [
  {
    title: "Communication",
    items: [
      { key: "messages", label: "Chat Messages", desc: "New messages in trip chats" },
      { key: "mentions", label: "Mentions", desc: "@Mentions are always enabled", locked: true },
    ],
  },
  {
    title: "Trip activity",
    items: [
      { key: "trip_updates", label: "Trip Updates" },
      { key: "trip_reminders", label: "Trip Reminders" },
      { key: "weather_alerts", label: "Weather Alerts" },
    ],
  },
  {
    title: "Social",
    items: [
      { key: "likes_comments", label: "Likes & Comments" },
      { key: "follow_activity", label: "Follow Activity" },
    ],
  },
  {
    title: "Inspiration",
    items: [
      { key: "festival_alerts", label: "Festival Alerts" },
      { key: "travel_inspiration", label: "Travel Inspiration" },
      { key: "marketing", label: "Promotions" },
    ],
  },
];

const LANGUAGES = [
  { value: "auto", label: "Auto (Device)" },
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
  { value: "mr", label: "मराठी" },
];

/** Flutter's SmartNotificationService.defaultPrefs — everything on except quiet hours. */
const DEFAULTS: Record<string, boolean | string> = {
  messages: true, mentions: true, trip_updates: true, trip_reminders: true,
  weather_alerts: true, likes_comments: true, follow_activity: true,
  festival_alerts: true, travel_inspiration: true, marketing: true,
  quiet_hours_enabled: false, quiet_hours_start: "22:00", quiet_hours_end: "08:00",
};

export default function NotificationPreferencesPage() {
  const [prefs, setPrefs] = useState<Record<string, boolean | string>>(DEFAULTS);
  const [language, setLanguage] = useState("auto");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api.getNotificationPrefs()
      .then(({ prefs: p, language: l }) => {
        if (!alive) return;
        setPrefs({ ...DEFAULTS, ...p });
        setLanguage(l || "auto");
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Couldn't load your preferences"))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  function set(key: string, value: boolean | string) {
    setPrefs((p) => ({ ...p, [key]: value }));
    setSaved(false);
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      // Mentions are always on in Flutter — never persist it as false.
      await api.updateNotificationPrefs({ ...prefs, mentions: true }, language);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your preferences");
    } finally { setSaving(false); }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4" aria-busy="true">
        <div className="h-8 w-56 rounded-lg bg-slate-100 animate-pulse" />
        {[1, 2, 3].map((i) => <div key={i} className="h-36 rounded-2xl bg-slate-100 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/app/settings" aria-label="Back to settings" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Notification Preferences</h1>
      </div>

      {error && <p className="mb-6 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>}

      <div className="space-y-6">
        {GROUPS.map((g) => (
          <section key={g.title} className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">{g.title}</h2>
            <div className="space-y-5">
              {g.items.map((item) => (
                <div key={item.key} className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 flex items-center gap-1.5">
                      {item.label}
                      {item.locked && <Lock size={12} className="text-slate-400" aria-label="Always on" />}
                    </p>
                    {item.desc && <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>}
                  </div>
                  <button
                    role="switch"
                    aria-checked={item.locked ? true : prefs[item.key] !== false}
                    aria-label={item.label}
                    disabled={item.locked}
                    onClick={() => set(item.key, prefs[item.key] === false)}
                    className={`w-11 h-6 rounded-full shrink-0 relative transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                      (item.locked || prefs[item.key] !== false) ? "bg-slate-900" : "bg-slate-200"
                    }`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                      (item.locked || prefs[item.key] !== false) ? "left-[22px]" : "left-0.5"
                    }`} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Language</h2>
          <label htmlFor="lang" className="block text-sm font-medium text-slate-900 mb-2">Notification Language</label>
          <select
            id="lang" value={language}
            onChange={(e) => { setLanguage(e.target.value); setSaved(false); }}
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          >
            {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Quiet hours</h2>
          <div className="flex items-start gap-4 mb-4">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-900">Do Not Disturb</p>
              <p className="text-xs text-slate-500 mt-0.5">Pause notifications during these hours.</p>
            </div>
            <button
              role="switch" aria-checked={prefs.quiet_hours_enabled === true} aria-label="Do Not Disturb"
              onClick={() => set("quiet_hours_enabled", prefs.quiet_hours_enabled !== true)}
              className={`w-11 h-6 rounded-full shrink-0 relative transition-colors ${
                prefs.quiet_hours_enabled === true ? "bg-slate-900" : "bg-slate-200"}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                prefs.quiet_hours_enabled === true ? "left-[22px]" : "left-0.5"}`} />
            </button>
          </div>
          {prefs.quiet_hours_enabled === true && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="qh-from" className="block text-sm font-medium text-slate-700 mb-1.5">From</label>
                <input id="qh-from" type="time" value={String(prefs.quiet_hours_start ?? "22:00")}
                  onChange={(e) => set("quiet_hours_start", e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10" />
              </div>
              <div>
                <label htmlFor="qh-to" className="block text-sm font-medium text-slate-700 mb-1.5">Until</label>
                <input id="qh-to" type="time" value={String(prefs.quiet_hours_end ?? "08:00")}
                  onChange={(e) => set("quiet_hours_end", e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10" />
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="sticky bottom-20 lg:bottom-6 mt-8 flex items-center gap-3">
        <button onClick={save} disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 shadow-sm">
          {saving ? "Saving…" : "Save changes"}
        </button>
        {saved && (
          <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
            <Check size={16} /> Notification preferences saved
          </span>
        )}
      </div>
    </div>
  );
}
