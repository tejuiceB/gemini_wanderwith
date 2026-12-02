"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Settings, Share2, Edit, MapPin, BadgeCheck, Globe, Phone,
  MessageCircle, Mail, CalendarDays, ShieldCheck, Backpack,
  BookOpen, Info, Plane, User as UserIcon, Building2, Lock, ImageOff,
  Layers,
} from "lucide-react";
import {
  api, profileVisibility, type UserProfile, type Post, type Trip,
  type FollowStatus, type Row,
} from "@/lib/api/client";
import { env } from "@/lib/env";
import { DEFAULT_TRAVELER_COVER, DEFAULT_AGENCY_COVER } from "@/lib/scenicPhotos";

/**
 * Role-aware profile.
 *
 * Flutter parity: profile_screen.dart:1302 forks on `role == 'agency'` into
 * `_buildAgencyHeader` or `_buildStandardHeader`. Those two headers show
 * different fields, different stats and different tabs — this is NOT one
 * generic profile with a swapped title.
 *
 * Layering: the cover is `z-0` and the header block is `relative z-10`, so the
 * avatar (which overlaps the cover) always paints above it regardless of
 * breakpoint.
 */

const PAGE = 12; // Flutter PostService.getUserPosts default

export function ProfileView({ userId }: { userId?: string }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [row, setRow] = useState<Row | null>(null);
  const [me, setMe] = useState<string | null>(null);
  const [status, setStatus] = useState<FollowStatus>("none");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [posts, setPosts] = useState<Post[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [counts, setCounts] = useState<{ posts: number; followers: number; following: number; trips: number } | null>(null);
  const [tabLoading, setTabLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const isSelf = !!me && (!userId || userId === me);
  const targetId = userId ?? me ?? undefined;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const currentId = await api.getCurrentUserId();
        if (!alive) return;
        setMe(currentId);
        const uid = userId ?? currentId;
        if (!uid) { setNotFound(true); return; }

        const [p, r] = await Promise.all([
          userId && userId !== currentId ? api.getProfileById(userId) : api.getProfile(),
          api.getProfileRowById(uid).catch(() => null),
        ]);
        if (!alive) return;
        setProfile(p);
        setRow(r);

        if (userId && userId !== currentId) {
          api.getFollowStatus(userId).then((s) => { if (alive) setStatus(s); }).catch(() => {});
        }
      } catch {
        if (alive) setNotFound(true);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [userId]);

  const isAgency = profile?.role === "agency";
  const isFollowedBy = row?.is_followed_by === true;
  const vis = profile
    ? profileVisibility(profile, { uid: me, isFollowing: status === "following", isFollowedBy })
    : { canSeeContent: false, canSeeMetadata: false };
  const hideFollows = row?.hide_followers_list === true && !isSelf;

  const load = useCallback(() => {
    if (!targetId || !profile) return;
    setTabLoading(true);
    Promise.allSettled([
      vis.canSeeContent ? api.getUserPosts(targetId, PAGE) : Promise.resolve([]),
      isAgency || vis.canSeeContent ? api.getUserTrips(targetId) : Promise.resolve([]),
      api.getUserPostCount(targetId),
      api.getFollowCounts(targetId),
    ]).then(([p, t, pc, fc]) => {
      const list = p.status === "fulfilled" ? p.value : [];
      const tl = t.status === "fulfilled" ? t.value : [];
      setPosts(list);
      setTrips(tl);
      setHasMore(list.length >= PAGE);
      setCounts({
        posts: pc.status === "fulfilled" ? pc.value : list.length,
        followers: fc.status === "fulfilled" ? fc.value.followers : 0,
        following: fc.status === "fulfilled" ? fc.value.following : 0,
        trips: tl.length,
      });
    }).finally(() => setTabLoading(false));
  }, [targetId, profile, vis.canSeeContent]);

  useEffect(() => { load(); }, [load]);

  async function loadMore() {
    if (loadingMore || !targetId) return;
    setLoadingMore(true);
    try {
      const more = await api.getUserPosts(targetId, PAGE, posts.length);
      setPosts((prev) => {
        const seen = new Set(prev.map((x) => x.id));
        return [...prev, ...more.filter((x) => !seen.has(x.id))];
      });
      setHasMore(more.length >= PAGE);
    } finally { setLoadingMore(false); }
  }

  async function toggleFollow() {
    if (!userId) return;
    const prev = status;
    try {
      if (prev === "none") setStatus(await api.followProfile(userId));
      else { await api.unfollowProfile(userId); setStatus("none"); }
      const fc = await api.getFollowCounts(userId);
      setCounts((c) => c ? { ...c, followers: fc.followers, following: fc.following } : c);
    } catch { setStatus(prev); }
  }

  if (loading) return <ProfileSkeleton />;

  if (notFound || !profile) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-6">
        <UserIcon size={36} className="mx-auto text-slate-300 mb-3" />
        <h1 className="font-semibold text-slate-900 mb-1">
          {userId ? "Profile not found" : "Finish setting up your profile"}
        </h1>
        <p className="text-sm text-slate-500 mb-5">
          {userId
            ? "This account doesn't exist or isn't available to you."
            : "You're signed in, but your WanderWith profile isn't set up yet."}
        </p>
        <Link href={userId ? "/app/explore" : "/onboarding"}
          className="inline-flex px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800">
          {userId ? "Back to Explore" : "Complete your profile"}
        </Link>
      </div>
    );
  }

  const shared = {
    profile, row, isSelf, isAgency, status, vis, hideFollows, counts,
    posts, trips, tabLoading, hasMore, loadingMore, loadMore, toggleFollow,
    targetId: targetId!,
  };

  return isAgency ? <AgencyProfile {...shared} /> : <TravelerProfile {...shared} />;
}

type Shared = {
  profile: UserProfile; row: Row | null; isSelf: boolean; isAgency: boolean;
  status: FollowStatus; vis: { canSeeContent: boolean; canSeeMetadata: boolean };
  hideFollows: boolean;
  counts: { posts: number; followers: number; following: number; trips: number } | null;
  posts: Post[]; trips: Trip[]; tabLoading: boolean; hasMore: boolean;
  loadingMore: boolean; loadMore: () => void; toggleFollow: () => void; targetId: string;
};

/* ───────────────────────── Traveler ───────────────────────── */

function TravelerProfile(s: Shared) {
  const { profile, isSelf, vis, hideFollows, counts, status } = s;
  const [tab, setTab] = useState<"journal" | "trips">("journal");
  const name = profile.displayName || profile.username || "Traveler";
  const locked = !isSelf && profile.isPrivate && status !== "following";

  return (
    <div className="pb-24 lg:pb-8">
      <Cover url={profile.coverImageUrl || (s.row?.cover_image_url as string) || (s.row?.coverImageUrl as string)} fallback={DEFAULT_TRAVELER_COVER} />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Traveler avatar is CENTERED (profile_screen.dart:1857) */}
        <div className="flex flex-col items-center -mt-12 sm:-mt-14">
          <Avatar url={profile.avatarUrl} name={name} ring />
          <h1 className="mt-3 text-xl font-bold text-slate-900 text-center flex items-center gap-1.5">
            {name}
          </h1>
          {profile.username && <p className="text-sm text-slate-500">@{profile.username}</p>}
          {(profile.city || profile.country) && (
            <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
              <MapPin size={12} /> {[profile.city, profile.country].filter(Boolean).join(", ")}
            </p>
          )}
          {profile.bio && (
            <p className="text-sm text-slate-600 mt-2 text-center max-w-md line-clamp-3">{profile.bio}</p>
          )}
          {s.row?.is_followed_by === true && !isSelf && (
            <span className="mt-2 px-2.5 py-1 rounded-full bg-blue-50 text-[11px] font-bold text-blue-600">
              Follows You
            </span>
          )}
        </div>

        <StatsRibbon
          items={[
            { label: "TRIPS", value: vis.canSeeMetadata ? counts?.trips : 0 },
            { label: "JOURNALS", value: counts?.posts },
            { label: "FOLLOWERS", value: hideFollows ? "—" : (vis.canSeeMetadata ? counts?.followers : 0),
              href: vis.canSeeContent && !hideFollows ? `/app/profile/${s.targetId}/followers?type=followers` : undefined },
            { label: "FOLLOWING", value: hideFollows ? "—" : (vis.canSeeMetadata ? counts?.following : 0),
              href: vis.canSeeContent && !hideFollows ? `/app/profile/${s.targetId}/followers?type=following` : undefined },
          ]}
        />

        <Actions
          isSelf={isSelf}
          status={status}
          onFollow={s.toggleFollow}
          secondaryLabel="Message"
          secondaryIcon={MessageCircle}
          onSecondary={() => alert("Chat is coming soon.")}
          username={profile.username}
        />

        {profile.interests?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {profile.interests.map((i) => (
              <span key={i} className="px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-600">{i}</span>
            ))}
          </div>
        )}

        <Tabs
          tabs={[
            { key: "journal", label: "Travel Journal", icon: BookOpen },
            { key: "trips", label: "Planned Trips", icon: Plane },
          ]}
          active={tab}
          onChange={(k) => setTab(k as typeof tab)}
        />

        {locked ? <PrivacyLock name={name} /> : (
          <>
            {tab === "journal" && <PostGrid {...s} />}
            {tab === "trips" && <TripList trips={s.trips} loading={s.tabLoading} label="trips" />}
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── Agency ───────────────────────── */

function AgencyProfile(s: Shared) {
  const { profile, row, isSelf, counts, status, hideFollows } = s;
  const [tab, setTab] = useState<"packages" | "feed" | "about">("packages");
  const title = profile.displayName || profile.agencyName || "Agency Profile";
  const spec = profile.specializations?.[0];
  const website = str(row?.website);
  const phone = str(row?.phone);
  const whatsapp = str(row?.whatsapp_number);
  const agencyEmail = str(row?.agency_email) || str(row?.email);
  const officeLocation = str(row?.office_location) || profile.city;
  const year = row?.year_established;
  const license = str(row?.license_number);
  const narrative = str(row?.agency_description);

  function contactAgency() {
    if (whatsapp) window.open(`https://wa.me/${whatsapp.replace(/\D/g, "")}`, "_blank");
    else if (agencyEmail) window.location.href = `mailto:${agencyEmail}`;
    else if (phone) window.location.href = `tel:${phone}`;
    else alert("Contact info not available.");
  }

  return (
    <div className="pb-24 lg:pb-8">
      <Cover url={profile.coverImageUrl || (row?.cover_image_url as string) || (row?.coverImageUrl as string)} fallback={DEFAULT_AGENCY_COVER} />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Agency logo is LEFT-aligned (profile_screen.dart:1390) */}
        <div className="-mt-12 sm:-mt-14">
          <Avatar url={profile.avatarUrl} name={title} agency />

          <h1 className="mt-3 text-[22px] font-bold text-slate-900 flex items-center gap-1.5">
            {title}
            {profile.isVerified && <BadgeCheck size={20} className="text-blue-500 shrink-0" aria-label="Verified" />}
          </h1>
          <p className="text-sm text-slate-500">
            @{profile.username ?? "agency"}{spec ? ` • ${spec}` : ""}
          </p>

          <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-2">
            {officeLocation && <Meta icon={MapPin}>{officeLocation}</Meta>}
            {year != null && <Meta icon={CalendarDays}>Est. {String(year)}</Meta>}
            {license && <Meta icon={ShieldCheck}>Lic: {license}</Meta>}
          </div>

          {row?.is_followed_by === true && !isSelf && (
            <p className="text-xs text-slate-500 mt-2">Follows You</p>
          )}

          {profile.bio && <p className="text-[13.5px] text-slate-700 mt-3">{profile.bio}</p>}
          {narrative && narrative.trim() !== (profile.bio ?? "").trim() && (
            <p className="text-[12.5px] text-slate-500 mt-2 line-clamp-3">{narrative}</p>
          )}

          {(website || phone || whatsapp || agencyEmail) && (
            <div className="flex flex-wrap gap-2 mt-3">
              {website && (
                <ContactChip icon={Globe} href={website.startsWith("http") ? website : `https://${website}`}>
                  {website.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]}
                </ContactChip>
              )}
              {phone && <ContactChip icon={Phone} href={`tel:${phone}`}>Call Agency</ContactChip>}
              {whatsapp && <ContactChip icon={MessageCircle} href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}>WhatsApp</ContactChip>}
              {agencyEmail && <ContactChip icon={Mail} href={`mailto:${agencyEmail}`}>Email</ContactChip>}
            </div>
          )}
        </div>

        {/* Agency ribbon has 3 stats and masks with "••" */}
        <StatsRibbon
          items={[
            { label: "HOSTED TOURS", value: counts?.trips },
            { label: "FOLLOWERS", value: hideFollows ? "••" : counts?.followers,
              href: !hideFollows ? `/app/profile/${s.targetId}/followers?type=followers` : undefined },
            { label: "FOLLOWING", value: hideFollows ? "••" : counts?.following,
              href: !hideFollows ? `/app/profile/${s.targetId}/followers?type=following` : undefined },
          ]}
        />

        <Actions
          isSelf={isSelf}
          status={status}
          onFollow={s.toggleFollow}
          followLabel={status === "following" ? "Following ✓" : status === "pending" ? "Requested" : "Follow Agency"}
          secondaryLabel="Contact Agency"
          secondaryIcon={MessageCircle}
          onSecondary={contactAgency}
          username={profile.username}
        />

        <Tabs
          tabs={[
            { key: "packages", label: "Packages", icon: Backpack },
            { key: "feed", label: "Feed", icon: BookOpen },
            { key: "about", label: "About", icon: Info },
          ]}
          active={tab}
          onChange={(k) => setTab(k as typeof tab)}
        />

        {/* Agency tabs have no privacy lock (profile_screen.dart §3) */}
        {tab === "packages" && <TripList trips={s.trips} loading={s.tabLoading} label="packages" asPackages />}
        {tab === "feed" && <PostGrid {...s} />}
        {tab === "about" && <AgencyAbout profile={profile} row={row} />}
      </div>
    </div>
  );
}

function AgencyAbout({ profile, row }: { profile: UserProfile; row: Row | null }) {
  const items = [
    ["About", str(row?.agency_description) || profile.bio],
    ["Specializations", (profile.specializations ?? []).join(", ")],
    ["Website", str(row?.website)],
    ["Email", str(row?.agency_email) || str(row?.email)],
    ["Phone", str(row?.phone)],
    ["WhatsApp", str(row?.whatsapp_number)],
    ["24/7 emergency contact", str(row?.emergency_contact)],
    ["Headquarters", str(row?.office_location) || profile.city],
    ["Licence", str(row?.license_number)],
    ["Established", row?.year_established != null ? String(row.year_established) : ""],
  ].filter(([, v]) => v);

  if (!items.length) {
    return <EmptyPanel icon={Info} title="No details yet" body="This agency hasn't added its business details." />;
  }
  return (
    <dl className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100">
      {items.map(([k, v]) => (
        <div key={k} className="px-5 py-4">
          <dt className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">{k}</dt>
          <dd className="text-sm text-slate-800 whitespace-pre-line">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ───────────────────────── Shared pieces ───────────────────────── */

const str = (v: unknown) => (v == null ? "" : String(v));

function Cover({ url, fallback }: { url?: string | null; fallback: string }) {
  return (
    <div className="relative z-0 h-40 sm:h-48 lg:h-56 bg-slate-200 overflow-hidden">
      <img
        src={url ? env.resolveMediaUrl(url) : fallback}
        alt=""
        className="w-full h-full object-cover"
        onError={(e) => { e.currentTarget.src = fallback; }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-slate-50" />
    </div>
  );
}

function Avatar({ url, name, ring, agency }: { url?: string | null; name: string; ring?: boolean; agency?: boolean }) {
  const [broken, setBroken] = useState(false);
  const show = url && !broken;
  return (
    <div className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full shrink-0 grid place-items-center overflow-hidden ring-4 ring-white shadow-md bg-slate-200 ${
      ring ? "outline outline-2 outline-offset-2 outline-blue-500/60" : ""}`}>
      {show ? (
        <img src={env.resolveMediaUrl(url!)} alt={name} className="w-full h-full object-cover" onError={() => setBroken(true)} />
      ) : (
        <span className="text-2xl font-bold text-slate-500 select-none">
          {name.trim().charAt(0).toUpperCase() || (agency ? <Building2 size={28} /> : <UserIcon size={28} />)}
        </span>
      )}
    </div>
  );
}

function Meta({ icon: Icon, children }: { icon: typeof MapPin; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
      <Icon size={12} /> {children}
    </span>
  );
}

function ContactChip({ icon: Icon, href, children }: { icon: typeof Globe; href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-medium text-slate-700 hover:bg-slate-200 transition-colors">
      <Icon size={13} /> {children}
    </a>
  );
}

function StatsRibbon({ items }: { items: Array<{ label: string; value: number | string | null | undefined; href?: string }> }) {
  return (
    <div className="my-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex divide-x divide-slate-100">
      {items.map((s) => {
        const body = (
          <>
            <span className="block text-lg font-bold text-slate-900">{s.value ?? "—"}</span>
            <span className="block text-[10px] font-semibold text-slate-400 tracking-widest">{s.label}</span>
          </>
        );
        return s.href ? (
          <Link key={s.label} href={s.href} className="flex-1 text-center py-3.5 hover:bg-slate-50 transition-colors">{body}</Link>
        ) : (
          <div key={s.label} className="flex-1 text-center py-3.5">{body}</div>
        );
      })}
    </div>
  );
}

function Actions({ isSelf, status, onFollow, followLabel, secondaryLabel, secondaryIcon: SIcon, onSecondary, username }: {
  isSelf: boolean; status: FollowStatus; onFollow: () => void; followLabel?: string;
  secondaryLabel: string; secondaryIcon: typeof MessageCircle; onSecondary: () => void; username?: string;
}) {
  const [toast, setToast] = useState("");
  async function share() {
    const url = typeof window !== "undefined" ? `${window.location.origin}/u/${username ?? ""}` : "";
    try {
      if (navigator.share) await navigator.share({ title: "WanderWith", url });
      else { await navigator.clipboard.writeText(url); setToast("Link copied"); }
    } catch { /* dismissed */ }
    setTimeout(() => setToast(""), 2000);
  }

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {isSelf ? (
        <>
          <Link href="/app/profile/edit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">
            <Edit size={14} /> Edit Profile
          </Link>
          <button onClick={share}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">
            <Share2 size={14} /> Share Profile
          </button>
          <Link href="/app/settings" aria-label="Settings"
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50">
            <Settings size={16} />
          </Link>
        </>
      ) : (
        <>
          <button onClick={onFollow} aria-pressed={status !== "none"}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              status === "none" ? "bg-slate-900 text-white hover:bg-slate-800" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            {followLabel ?? (status === "following" ? "Following" : status === "pending" ? "Requested" : "Follow")}
          </button>
          <button onClick={onSecondary}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">
            <SIcon size={14} /> {secondaryLabel}
          </button>
        </>
      )}
      {toast && <span role="status" className="self-center text-xs font-medium text-slate-500">{toast}</span>}
    </div>
  );
}

function Tabs({ tabs, active, onChange }: {
  tabs: Array<{ key: string; label: string; icon: typeof BookOpen }>;
  active: string; onChange: (k: string) => void;
}) {
  return (
    <div className="flex border-b border-slate-200 mb-6 overflow-x-auto no-scrollbar" role="tablist">
      {tabs.map((t) => (
        <button key={t.key} role="tab" aria-selected={active === t.key} onClick={() => onChange(t.key)}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
            active === t.key ? "text-slate-900 border-slate-900" : "text-slate-500 border-transparent hover:text-slate-700"}`}>
          <t.icon size={15} /> {t.label}
        </button>
      ))}
    </div>
  );
}

function PostGrid(s: Shared) {
  if (s.tabLoading) {
    return <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" aria-busy="true">
      {[1,2,3,4,5,6].map((i) => <div key={i} className="aspect-square rounded-xl bg-slate-100 animate-pulse" />)}
    </div>;
  }
  if (!s.posts.length) {
    return <EmptyPanel icon={BookOpen} title="No posts yet"
      body={s.isSelf ? "Share a moment from your travels and it will appear here." : "This account hasn't posted yet."} />;
  }
  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {s.posts.map((p) => {
          const media = p.imageUrl || p.imageUrls?.[0];
          const hasMultiple = Boolean(p.imageUrls && p.imageUrls.length > 1);
          return (
            <Link key={p.id} href={`/app/posts/${p.id}`} className="relative block aspect-square rounded-xl overflow-hidden bg-slate-100 group">
              {media ? (
                <img src={env.resolveMediaUrl(media)} alt={p.caption || "Post"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              ) : (
                <span className="w-full h-full grid place-items-center"><ImageOff size={20} className="text-slate-300" /></span>
              )}
              {hasMultiple && (
                <span className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 backdrop-blur-xs text-white shadow-xs pointer-events-none">
                  <Layers size={13} />
                </span>
              )}
            </Link>
          );
        })}
      </div>
      {s.hasMore && (
        <div className="text-center mt-6">
          <button onClick={s.loadMore} disabled={s.loadingMore}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
            {s.loadingMore ? "Loading…" : "Load more posts"}
          </button>
        </div>
      )}
    </>
  );
}

function TripList({ trips, loading, label, asPackages }: {
  trips: Trip[]; loading: boolean; label: string; asPackages?: boolean;
}) {
  if (loading) {
    return <div className="space-y-3" aria-busy="true">{[1,2,3].map((i) => <div key={i} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />)}</div>;
  }
  if (!trips.length) {
    return <EmptyPanel icon={asPackages ? Backpack : Plane}
      title={asPackages ? "No hosted packages yet" : "No trips yet"}
      body={asPackages ? "This agency has not published public trips or tour packages yet." : "Planned trips will appear here."} />;
  }
  return (
    <div className="space-y-3">
      {trips.map((t) => {
        let duration = "";
        if (t.startDate && t.endDate) {
          const d = Math.round((new Date(t.endDate).getTime() - new Date(t.startDate).getTime()) / 86400000) + 1;
          if (d > 0) duration = `${d} Days / ${Math.max(d - 1, 0)} Nights`;
        }
        return (
          <Link key={t.id} href={`/app/trips/${t.id}`}
            className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 transition-colors">
            <span className="w-14 h-14 rounded-xl bg-slate-100 overflow-hidden shrink-0 grid place-items-center">
              {t.coverImageUrl
                ? <img src={env.resolveMediaUrl(t.coverImageUrl)} alt="" className="w-full h-full object-cover" />
                : <MapPin size={18} className="text-slate-400" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-900 truncate">{t.name}</span>
              <span className="block text-xs text-slate-500 truncate">{duration || t.location}</span>
            </span>
            {asPackages && (
              <span className="text-xs font-semibold text-slate-700 shrink-0">
                {t.estimatedCost && t.estimatedCost > 0 ? `₹${Math.round(t.estimatedCost)}` : "Custom Quote"}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

function PrivacyLock({ name }: { name: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-10 text-center">
      <Lock size={28} className="mx-auto text-slate-300 mb-3" />
      <h2 className="font-semibold text-slate-900 mb-1">This account is private</h2>
      <p className="text-sm text-slate-500">Follow {name} to see their journal and trips.</p>
    </div>
  );
}

function EmptyPanel({ icon: Icon, title, body }: { icon: typeof BookOpen; title: string; body: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-10 text-center">
      <Icon size={28} className="mx-auto text-slate-300 mb-3" />
      <h2 className="font-semibold text-slate-900 mb-1">{title}</h2>
      <p className="text-sm text-slate-500">{body}</p>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="pb-24 lg:pb-8" aria-busy="true">
      <div className="h-40 sm:h-48 lg:h-56 bg-slate-100 animate-pulse" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center -mt-12 sm:-mt-14">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-200 ring-4 ring-white" />
          <div className="h-5 w-40 rounded bg-slate-100 animate-pulse mt-3" />
          <div className="h-4 w-24 rounded bg-slate-100 animate-pulse mt-2" />
        </div>
        <div className="h-20 rounded-2xl bg-slate-100 animate-pulse my-6" />
        <div className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
      </div>
    </div>
  );
}
