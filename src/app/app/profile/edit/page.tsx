"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Camera, Loader2, X } from "lucide-react";
import { api, type Row } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { env } from "@/lib/env";
import { DEFAULT_TRAVELER_COVER, DEFAULT_AGENCY_COVER } from "@/lib/scenicPhotos";

/**
 * Edit Profile — role aware.
 *
 * Flutter parity: edit_profile_screen.dart sets `_isAgency` once from the
 * loaded profile (:121) and renders `_buildAgencyForm` or `_buildTravelerForm`
 * (:632). Role is NOT editable here — AuthService.updateProfile has no `role`
 * parameter, so the field sets below never include it.
 */

// edit_profile_screen.dart:97-110
const SPECIALIZATIONS = [
  "Adventure Tours", "Cultural Tours", "Luxury Packages", "Budget Travel",
  "Honeymoon", "Group Tours", "Corporate Travel", "Wildlife Safari",
  "Pilgrimage", "Cruise Packages", "Trekking & Hiking", "International",
];

export default function EditProfilePage() {
  const router = useRouter();
  const { profile, refreshSession } = useAuth();

  const [row, setRow] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [f, setF] = useState<Record<string, string>>({});
  const [interests, setInterests] = useState<string[]>([]);
  const [interestDraft, setInterestDraft] = useState("");
  const [specs, setSpecs] = useState<string[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState<"avatar" | "cover" | null>(null);

  // Username availability (Flutter debounces 400ms, min length 3)
  const [originalUsername, setOriginalUsername] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const unameTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isAgency = profile?.role === "agency";
  const set = (k: string, v: string) => { setF((p) => ({ ...p, [k]: v })); setSaved(false); };

  useEffect(() => {
    let alive = true;
    api.getOwnProfileRow()
      .then((r) => {
        if (!alive || !r) return;
        setRow(r);
        const s = (k: string) => (r[k] == null ? "" : String(r[k]));
        setF({
          display_name: s("display_name"), username: s("username"), bio: s("bio"),
          phone: s("phone"), city: s("city"), country: s("country"),
          passport_country: s("passport_country"), residence_country: s("residence_country"),
          date_of_birth: s("date_of_birth"),
          agency_name: s("agency_name"), contact_person: s("contact_person"),
          year_established: s("year_established"), license_number: s("license_number"),
          whatsapp_number: s("whatsapp_number"), agency_email: s("agency_email"),
          emergency_contact: s("emergency_contact"), website: s("website"),
          office_location: s("office_location"), agency_description: s("agency_description"),
          instagram_url: s("instagram_url"), twitter_url: s("twitter_url"),
          youtube_url: s("youtube_url"), other_urls: Array.isArray(r.other_urls) ? String(r.other_urls[0] ?? "") : "",
        });
        setOriginalUsername(s("username"));
        setInterests(Array.isArray(r.interests) ? r.interests.map(String) : []);
        setSpecs(Array.isArray(r.specializations) ? r.specializations.map(String) : []);
        setAvatarUrl(s("avatar_url") || null);
        setCoverUrl(s("cover_image_url") || null);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Couldn't load your profile"))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  // Username uniqueness — Flutter: 400ms debounce, skip when unchanged or <3 chars
  useEffect(() => {
    const clean = (f.username ?? "").toLowerCase().trim();
    if (unameTimer.current) clearTimeout(unameTimer.current);
    if (!clean || clean === originalUsername || clean.length < 3) { setAvailable(null); return; }
    setChecking(true);
    unameTimer.current = setTimeout(async () => {
      try {
        const taken = await api.isUsernameTaken(clean);
        setAvailable(!taken);
      } catch {
        setAvailable(true); // Flutter fails open
      } finally { setChecking(false); }
    }, 400);
    return () => { if (unameTimer.current) clearTimeout(unameTimer.current); };
  }, [f.username, originalUsername]);

  async function pick(kind: "avatar" | "cover") {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setUploading(kind);
      setError("");
      try {
        const key = await api.uploadMedia(file, kind === "avatar" ? "avatars" : "covers", file.name);
        if (kind === "avatar") setAvatarUrl(key); else setCoverUrl(key);
        setSaved(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : `Couldn't upload the ${kind}.`);
      } finally { setUploading(null); }
    };
    input.click();
  }

  async function save() {
    if (saving) return;
    const uname = (f.username ?? "").toLowerCase().trim();
    if (uname && uname.length < 3) { setError("Handle / Username must be at least 3 characters"); return; }
    if (available === false) { setError("Handle is already taken. Please choose another."); return; }

    setSaving(true);
    setError("");
    try {
      const other = (f.other_urls ?? "").trim();
      const common: Row = {
        // Agency stores its brand name in display_name (edit_profile_screen.dart:1193)
        display_name: isAgency ? ((f.agency_name || f.display_name) ?? "").trim() : (f.display_name ?? "").trim(),
        username: uname,
        bio: (f.bio ?? "").trim(),
        phone: (f.phone ?? "").trim(),
        city: (f.city ?? "").trim() || String(row?.city ?? ""),
        country: (f.country ?? "").trim() || String(row?.country ?? ""),
        instagram_url: (f.instagram_url ?? "").trim(),
        twitter_url: (f.twitter_url ?? "").trim(),
        youtube_url: (f.youtube_url ?? "").trim(),
        other_urls: other ? [other.startsWith("http") ? other : `https://${other}`] : [],
        ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
        ...(coverUrl ? { cover_image_url: coverUrl } : {}),
      };

      const roleFields: Row = isAgency
        ? {
            agency_name: (f.agency_name ?? "").trim() || null,
            contact_person: (f.contact_person ?? "").trim() || null,
            office_location: (f.office_location ?? "").trim() || null,
            agency_description: (f.agency_description ?? "").trim() || null,
            license_number: (f.license_number ?? "").trim() || null,
            website: (f.website ?? "").trim(),
            whatsapp_number: (f.whatsapp_number ?? "").trim(),
            agency_email: (f.agency_email ?? "").trim(),
            emergency_contact: (f.emergency_contact ?? "").trim(),
            specializations: specs,
            year_established: f.year_established ? Number(f.year_established) || null : null,
          }
        : {
            date_of_birth: (f.date_of_birth ?? "").trim() || null,
            interests,
            passport_country: (f.passport_country ?? "").trim(),
            residence_country: (f.residence_country ?? "").trim(),
          };

      await api.updateProfileRow({ ...common, ...roleFields });
      await refreshSession();
      setSaved(true);
      setTimeout(() => router.push("/app/profile"), 600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your profile");
    } finally { setSaving(false); }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4" aria-busy="true">
        <div className="h-8 w-44 rounded-lg bg-slate-100 animate-pulse" />
        {[1,2,3].map((i) => <div key={i} className="h-40 rounded-2xl bg-slate-100 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-2">
        <Link href="/app/profile" aria-label="Back to profile" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">
          {isAgency ? "Edit Agency Profile" : "Edit Profile"}
        </h1>
        {isAgency && (
          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[10px] font-bold tracking-widest text-blue-600">BUSINESS</span>
        )}
      </div>
      <p className="text-sm text-slate-500 mb-8">
        Signed in as {profile?.username ? `@${profile.username}` : profile?.displayName} · role is set at sign-up and can&apos;t be changed here.
      </p>

      {error && <p className="mb-6 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>}

      {/* Cover + avatar */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden mb-6">
        <div className="relative h-32 bg-slate-200">
          <img src={coverUrl ? env.resolveMediaUrl(coverUrl) : (isAgency ? DEFAULT_AGENCY_COVER : DEFAULT_TRAVELER_COVER)}
            alt="" className="w-full h-full object-cover" />
          <button onClick={() => pick("cover")} disabled={!!uploading}
            className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/55 text-white text-xs font-medium hover:bg-black/70 disabled:opacity-60">
            {uploading === "cover" ? <Loader2 size={12} className="animate-spin" /> : <Camera size={12} />}
            {isAgency ? "Change Agency Cover" : "Change Cover Photo"}
          </button>
        </div>
        <div className="px-5 pb-5">
          <div className="relative -mt-9 w-[72px]">
            <span className="block w-[72px] h-[72px] rounded-full ring-4 ring-white bg-slate-200 overflow-hidden grid place-items-center">
              {avatarUrl
                ? <img src={env.resolveMediaUrl(avatarUrl)} alt="" className="w-full h-full object-cover" />
                : <span className="text-xl font-bold text-slate-500">{(f.display_name || f.agency_name || "?").charAt(0).toUpperCase()}</span>}
            </span>
            <button onClick={() => pick("avatar")} disabled={!!uploading} aria-label="Change profile photo"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-slate-900 text-white grid place-items-center border-2 border-white disabled:opacity-60">
              {uploading === "avatar" ? <Loader2 size={12} className="animate-spin" /> : <Camera size={12} />}
            </button>
          </div>
        </div>
      </section>

      {isAgency ? (
        <div className="space-y-6">
          <Card title="Business Identity" sub="Brand name, handle, and credentials">
            <Field label="Agency / Company Name" v={f.agency_name} on={(x) => set("agency_name", x)} ph="e.g. Wanderlust Expeditions" />
            <UsernameField label="Agency Handle" v={f.username} on={(x) => set("username", x)} ph="agency_handle"
              checking={checking} available={available} />
            <Field label="Tagline / Headline" v={f.bio} on={(x) => set("bio", x)} rows={2} />
            <div className="grid grid-cols-3 gap-4">
              <Field label="Est. Year" v={f.year_established} on={(x) => set("year_established", x)} ph="2018" type="number" />
              <div className="col-span-2">
                <Field label="Govt / Tourism Reg. No." v={f.license_number} on={(x) => set("license_number", x)} ph="e.g. TOUR-88219" />
              </div>
            </div>
            <Field label="Primary Lead / Contact Person" v={f.contact_person} on={(x) => set("contact_person", x)} />
          </Card>

          <Card title="Contact & Booking Channels">
            <Field label="WhatsApp Business Number" v={f.whatsapp_number} on={(x) => set("whatsapp_number", x)} type="tel"
              help="Allows travelers to initiate direct WhatsApp chats for bookings" />
            <Field label="Official Business Phone" v={f.phone} on={(x) => set("phone", x)} type="tel" />
            <Field label="Agency Support Email" v={f.agency_email} on={(x) => set("agency_email", x)} type="email" />
            <Field label="24/7 On-Tour Emergency Contact" v={f.emergency_contact} on={(x) => set("emergency_contact", x)} type="tel" />
            <Field label="Official Website" v={f.website} on={(x) => set("website", x)} type="url" />
          </Card>

          <Card title="Headquarters & Location">
            <Field label="Headquarters / Office Address" v={f.office_location} on={(x) => set("office_location", x)} rows={2} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="City" v={f.city} on={(x) => set("city", x)} />
              <Field label="Country" v={f.country} on={(x) => set("country", x)} />
            </div>
          </Card>

          <Card title="About & Tour Specializations">
            <Field label="Company Narrative / About Agency" v={f.agency_description} on={(x) => set("agency_description", x)} rows={4} />
            <div>
              <p className="text-sm font-medium text-slate-700 mb-2">Tour Specializations</p>
              <div className="flex flex-wrap gap-2">
                {SPECIALIZATIONS.map((sp) => (
                  <button key={sp} onClick={() => { setSpecs((p) => p.includes(sp) ? p.filter((x) => x !== sp) : [...p, sp]); setSaved(false); }}
                    aria-pressed={specs.includes(sp)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      specs.includes(sp) ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                    {sp}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <SocialCard f={f} set={set} otherLabel="Other Booking / Portfolio Link" />
        </div>
      ) : (
        <div className="space-y-6">
          <Card title="Basic Info">
            <Field label="Display Name" v={f.display_name} on={(x) => set("display_name", x)} ph="Your full name" />
            <UsernameField label="Username" v={f.username} on={(x) => set("username", x)} ph="username"
              checking={checking} available={available} />
            <Field label="Bio" v={f.bio} on={(x) => set("bio", x)} rows={3} ph="Tell fellow travelers about yourself..." />
            <Field label="Phone" v={f.phone} on={(x) => set("phone", x)} type="tel" />
            <Field label="Date of Birth" v={f.date_of_birth} on={(x) => set("date_of_birth", x)} type="date" />
          </Card>

          <Card title="Travel Identity">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Passport Country" v={f.passport_country} on={(x) => set("passport_country", x)} />
              <Field label="Residence Country" v={f.residence_country} on={(x) => set("residence_country", x)} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="City" v={f.city} on={(x) => set("city", x)} />
              <Field label="Country" v={f.country} on={(x) => set("country", x)} />
            </div>
          </Card>

          <Card title="Interests & Vibe">
            <div className="flex gap-2">
              <input value={interestDraft} onChange={(e) => setInterestDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const v = interestDraft.trim();
                    if (v && !interests.includes(v)) { setInterests([...interests, v]); setSaved(false); }
                    setInterestDraft("");
                  }
                }}
                placeholder="Add Interest"
                className="flex-1 h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10" />
              <button onClick={() => {
                const v = interestDraft.trim();
                if (v && !interests.includes(v)) { setInterests([...interests, v]); setSaved(false); }
                setInterestDraft("");
              }} className="px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold">Add</button>
            </div>
            {interests.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {interests.map((i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-medium text-slate-700">
                    {i}
                    <button onClick={() => { setInterests(interests.filter((x) => x !== i)); setSaved(false); }}
                      aria-label={`Remove ${i}`} className="text-slate-400 hover:text-slate-700"><X size={12} /></button>
                  </span>
                ))}
              </div>
            )}
          </Card>

          <SocialCard f={f} set={set} otherLabel="Other Link" />
        </div>
      )}

      <div className="sticky bottom-20 lg:bottom-6 mt-8 flex items-center gap-3">
        <button onClick={save} disabled={saving || !!uploading}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 shadow-sm">
          {saving ? "Saving…" : isAgency ? "Save Agency Profile" : "Save Changes"}
        </button>
        <Link href="/app/profile" className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</Link>
        {saved && <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600"><Check size={16} /> Saved</span>}
      </div>
    </div>
  );
}

function SocialCard({ f, set, otherLabel }: { f: Record<string,string>; set: (k: string, v: string) => void; otherLabel: string }) {
  return (
    <Card title="Social Profiles">
      <Field label="Instagram Profile" v={f.instagram_url} on={(x) => set("instagram_url", x)} type="url" />
      <Field label="Twitter / X" v={f.twitter_url} on={(x) => set("twitter_url", x)} type="url" />
      <Field label="YouTube Channel" v={f.youtube_url} on={(x) => set("youtube_url", x)} type="url" />
      <Field label={otherLabel} v={f.other_urls} on={(x) => set("other_urls", x)} type="url" />
    </Card>
  );
}

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
      <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{title}</h2>
      {sub && <p className="text-xs text-slate-400 mt-0.5 mb-4">{sub}</p>}
      <div className={`space-y-4 ${sub ? "" : "mt-4"}`}>{children}</div>
    </section>
  );
}

function Field({ label, v, on, ph, type = "text", rows, help }: {
  label: string; v?: string; on: (v: string) => void; ph?: string;
  type?: string; rows?: number; help?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      {rows ? (
        <textarea id={id} rows={rows} value={v ?? ""} onChange={(e) => on(e.target.value)} placeholder={ph}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400" />
      ) : (
        <input id={id} type={type} value={v ?? ""} onChange={(e) => on(e.target.value)} placeholder={ph}
          className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400" />
      )}
      {help && <p className="text-xs text-slate-400 mt-1">{help}</p>}
    </div>
  );
}

function UsernameField({ label, v, on, ph, checking, available }: {
  label: string; v?: string; on: (v: string) => void; ph?: string;
  checking: boolean; available: boolean | null;
}) {
  return (
    <div>
      <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">@</span>
        <input id="username" value={v ?? ""} onChange={(e) => on(e.target.value)} placeholder={ph} autoComplete="off"
          className="w-full h-10 pl-7 pr-9 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400" />
        <span className="absolute right-3 top-1/2 -translate-y-1/2">
          {checking && <Loader2 size={14} className="text-slate-400 animate-spin" />}
          {!checking && available === true && <Check size={14} className="text-emerald-600" />}
          {!checking && available === false && <X size={14} className="text-red-500" />}
        </span>
      </div>
      {checking && <p className="text-xs text-slate-400 mt-1">Checking handle availability…</p>}
      {!checking && available === false && <p className="text-xs text-red-600 mt-1">Handle is already taken. Try another.</p>}
    </div>
  );
}
