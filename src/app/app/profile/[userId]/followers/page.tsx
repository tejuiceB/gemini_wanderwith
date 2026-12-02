"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, Users, Lock } from "lucide-react";
import { api, profileVisibility, type UserProfile } from "@/lib/api/client";
import { ProfileRow } from "@/components/app/ProfileRow";

/**
 * Followers / Following list.
 *
 * Flutter parity: FollowsListScreen, reachable from the profile stats ribbon.
 * The ribbon only makes those stats tappable when
 * `canSeeContent && !hideFollowersList`, so this screen enforces the same gate
 * rather than relying on the caller.
 */
export default function FollowsListPage() {
  const params = useParams();
  const search = useSearchParams();
  const userId = params?.userId as string;
  const type = search?.get("type") === "following" ? "following" : "followers";

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [people, setPeople] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [target, me, status] = await Promise.all([
          api.getProfileById(userId),
          api.getCurrentUserId(),
          api.getFollowStatus(userId),
        ]);
        if (!alive) return;
        setProfile(target);

        const row = await api.getProfileRowById(userId).catch(() => null);
        const hideFollows = row?.hide_followers_list === true;

        const { canSeeContent } = profileVisibility(target, {
          uid: me,
          isFollowing: status === "following",
          isFollowedBy: false,
        });

        // Flutter disables the tap entirely when this is false.
        if (!canSeeContent || (hideFollows && me !== userId)) {
          setDenied(true);
          return;
        }

        const list = type === "followers"
          ? await api.getFollowers(userId)
          : await api.getFollowingProfiles(userId);
        if (alive) setPeople(list);
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : "Couldn't load this list");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [userId, type]);

  const title = type === "followers" ? "Followers" : "Following";
  const name = profile?.agencyName || profile?.displayName || profile?.username || "";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/app/profile/${userId}`} aria-label="Back to profile" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight font-serif">{title}</h1>
          {name && <p className="text-xs text-slate-500">@{profile?.username ?? name}</p>}
        </div>
      </div>

      <div className="flex gap-2 mb-5">
        {(["followers", "following"] as const).map((t) => (
          <Link
            key={t}
            href={`/app/profile/${userId}/followers?type=${t}`}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
              type === t ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {t}
          </Link>
        ))}
      </div>

      {loading && (
        <ul className="space-y-2" aria-busy="true">
          {[1, 2, 3].map((i) => <li key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />)}
        </ul>
      )}

      {!loading && denied && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
          <Lock size={26} className="mx-auto text-slate-300 mb-3" />
          <h2 className="font-semibold text-slate-900 mb-1">This list is private</h2>
          <p className="text-sm text-slate-500">
            {name || "This account"} keeps their {title.toLowerCase()} hidden.
          </p>
        </div>
      )}

      {!loading && !denied && error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>
      )}

      {!loading && !denied && !error && people.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
          <Users size={26} className="mx-auto text-slate-300 mb-3" />
          <h2 className="font-semibold text-slate-900 mb-1">No {title.toLowerCase()} yet</h2>
        </div>
      )}

      {!loading && !denied && people.length > 0 && (
        <ul className="space-y-2">
          {people.map((p) => <ProfileRow key={p.uid} profile={p} />)}
        </ul>
      )}
    </div>
  );
}
