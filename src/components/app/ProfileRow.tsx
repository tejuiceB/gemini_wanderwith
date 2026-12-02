"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User, Building2, BadgeCheck } from "lucide-react";
import { api, type UserProfile, type FollowStatus } from "@/lib/api/client";
import { env } from "@/lib/env";

/**
 * A profile row with the shared 3-state relationship control.
 *
 * Every surface that lists profiles (Explore, Followers, Following,
 * Suggested Agencies) uses this component so follow state can never diverge
 * between screens — it is always read from `getRelationshipStatus`.
 */
export function ProfileRow({
  profile,
  showFollow = true,
}: {
  profile: UserProfile;
  showFollow?: boolean;
}) {
  const [status, setStatus] = useState<FollowStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [isSelf, setIsSelf] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!showFollow) return;
    api.getFollowStatus(profile.uid)
      .then((s) => { if (alive) setStatus(s); })
      .catch(() => { if (alive) setStatus("none"); });
    api.getCurrentUserId()
      .then((me) => { if (alive) setIsSelf(me === profile.uid); })
      .catch(() => {});
    return () => { alive = false; };
  }, [profile.uid, showFollow]);

  async function toggle() {
    if (busy || status === null) return;
    setBusy(true);
    const prev = status;
    try {
      if (prev === "none") setStatus(await api.followProfile(profile.uid));
      else { await api.unfollowProfile(profile.uid); setStatus("none"); }
    } catch {
      setStatus(prev);
    } finally {
      setBusy(false);
    }
  }

  const isAgency = profile.role === "agency";
  const name = profile.agencyName || profile.displayName || profile.username || "Traveler";
  const label = status === "following" ? "Following" : status === "pending" ? "Requested" : "Follow";

  return (
    <li className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200/80">
      <Link href={`/app/profile/${profile.uid}`} className="shrink-0">
        <span className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden grid place-items-center">
          {profile.avatarUrl ? (
            <img src={env.resolveMediaUrl(profile.avatarUrl)} alt={name} className="w-full h-full object-cover" />
          ) : isAgency ? (
            <Building2 size={16} className="text-slate-500" />
          ) : (
            <User size={16} className="text-slate-500" />
          )}
        </span>
      </Link>

      <Link href={`/app/profile/${profile.uid}`} className="flex-1 min-w-0">
        <span className="flex items-center gap-1 text-sm font-semibold text-slate-900 truncate">
          {name}
          {profile.isVerified && <BadgeCheck size={14} className="text-blue-500 shrink-0" aria-label="Verified" />}
        </span>
        {profile.username && <span className="block text-xs text-slate-500 truncate">@{profile.username}</span>}
      </Link>

      {showFollow && !isSelf && status !== null && (
        <button
          onClick={toggle}
          disabled={busy}
          aria-pressed={status !== "none"}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 shrink-0 ${
            status === "none" ? "bg-slate-900 text-white hover:bg-slate-800" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {label}
        </button>
      )}
    </li>
  );
}
