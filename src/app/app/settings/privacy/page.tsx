"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { api, type PrivacySettings } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/AuthContext";

/**
 * Privacy Controls.
 * Flutter parity: AuthService.updatePrivacySettings — the same 11 profile
 * columns, the same allowed values, and the same "agencies are always public"
 * rule that onboarding enforces.
 */

/**
 * Privacy Controls.
 * Flutter parity: privacy_settings_screen.dart — the same 11 profile columns,
 * the same section headers, and the same allowed values. Note the "no one"
 * option is stored as `nobody`, not `none`, and post visibility has only two
 * options (there is no "only me" for posts).
 */

// Post visibility — privacy_settings_screen.dart:60
const POST_VISIBILITY = [
  { value: "public", label: "Public" },
  { value: "followers", label: "Followers Only" },
];
// Trips visibility — :71
const TRIPS_VISIBILITY = [
  { value: "public", label: "Everyone" },
  { value: "followers", label: "Followers" },
  { value: "private", label: "Only Me" },
];
// Travel mood / badges — :83, :95
const AUDIENCE = [
  { value: "public", label: "Public" },
  { value: "followers", label: "Followers" },
  { value: "nobody", label: "Nobody" },
];
// Message / comment / trip-invite privacy — :117, :131, :143
const CONTACT = [
  { value: "everyone", label: "Everyone" },
  { value: "followers", label: "Followers" },
  { value: "nobody", label: "Nobody" },
];

export default function PrivacySettingsPage() {
  const { profile, refreshSession } = useAuth();
  const [s, setS] = useState<PrivacySettings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const isAgency = profile?.role === "agency";

  useEffect(() => {
    let alive = true;
    api.getOwnProfileRow()
      .then((row) => {
        if (!alive || !row) return;
        setS({
          is_private: row.is_private as boolean,
          post_visibility: (row.post_visibility as string) ?? "followers",
          trips_visibility: (row.trips_visibility as string) ?? "followers",
          allow_follow_requests: (row.allow_follow_requests as boolean) ?? true,
          message_privacy: (row.message_privacy as string) ?? "followers",
          comment_privacy: (row.comment_privacy as string) ?? "everyone",
          hide_like_count: (row.hide_like_count as boolean) ?? false,
          hide_followers_list: (row.hide_followers_list as boolean) ?? false,
          trip_invite_privacy: (row.trip_invite_privacy as string) ?? "everyone",
          travel_mood_visibility: (row.travel_mood_visibility as string) ?? "public",
          badges_visibility: (row.badges_visibility as string) ?? "public",
        });
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Couldn't load privacy settings"))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  function set<K extends keyof PrivacySettings>(key: K, value: PrivacySettings[K]) {
    setS((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      // Flutter forces agencies public — never let an agency go private.
      const payload: PrivacySettings = isAgency ? { ...s, is_private: false } : s;
      await api.updatePrivacySettings(payload);
      await refreshSession();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save privacy settings");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4" aria-busy="true">
        <div className="h-8 w-48 rounded-lg bg-slate-100 animate-pulse" />
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/app/settings" aria-label="Back to settings" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Privacy Controls</h1>
      </div>

      {error && <p className="mb-6 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>}

      <div className="space-y-6">
        <Card title="Account privacy">
          {isAgency ? (
            <p className="text-sm text-slate-500">
              Agency accounts are always public so travellers can discover your packages.
            </p>
          ) : (
            <Toggle
              label="Private Account"
              desc="When your account is private, only people you approve can see your posts and trips."
              checked={!!s.is_private}
              onChange={(v) => set("is_private", v)}
            />
          )}
          <Toggle
            label="Allow follow requests"
            checked={s.allow_follow_requests !== false}
            onChange={(v) => set("allow_follow_requests", v)}
          />
        </Card>

        <Card title="Content visibility">
          <Choice label="Who can see my posts?" options={POST_VISIBILITY} value={s.post_visibility} onChange={(v) => set("post_visibility", v)} />
          <Choice label="Who can see my trips?" options={TRIPS_VISIBILITY} value={s.trips_visibility} onChange={(v) => set("trips_visibility", v)} />
          <Choice label="Who can see my travel mood?" options={AUDIENCE} value={s.travel_mood_visibility} onChange={(v) => set("travel_mood_visibility", v)} />
          <Choice label="Who can see my badges?" options={AUDIENCE} value={s.badges_visibility} onChange={(v) => set("badges_visibility", v)} />
        </Card>

        <Card title="Interactions">
          <Choice label="Who can message me?" options={CONTACT} value={s.message_privacy} onChange={(v) => set("message_privacy", v)} />
          <Choice label="Who can comment on my posts?" options={CONTACT} value={s.comment_privacy} onChange={(v) => set("comment_privacy", v)} />
          <Choice label="Who can invite me to trips?" options={CONTACT} value={s.trip_invite_privacy} onChange={(v) => set("trip_invite_privacy", v)} />
        </Card>

        <Card title="Content controls">
          <Toggle label="Hide like count on my posts"
            checked={!!s.hide_like_count} onChange={(v) => set("hide_like_count", v)} />
          <Toggle label="Hide followers / following list"
            checked={!!s.hide_followers_list} onChange={(v) => set("hide_followers_list", v)} />
        </Card>
      </div>

      <div className="sticky bottom-20 lg:bottom-6 mt-8 flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 shadow-sm"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
        {saved && (
          <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
            <Check size={16} /> Saved
          </span>
        )}
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
      <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">{title}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Toggle({ label, desc, checked, onChange }: {
  label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-900">{label}</p>
        {desc && <p className="text-xs text-slate-500 mt-0.5">{desc}</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full shrink-0 transition-colors relative ${checked ? "bg-slate-900" : "bg-slate-200"}`}
      >
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}

function Choice({ label, options, value, onChange }: {
  label: string; options: Array<{ value: string; label: string }>;
  value?: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-900 mb-2">{label}</p>
      <div className="flex gap-2 flex-wrap">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            aria-pressed={value === o.value}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              value === o.value ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
