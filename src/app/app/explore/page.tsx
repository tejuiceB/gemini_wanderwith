"use client";

import { Suspense, useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search, Compass, Hash, Building2, MapPin, ImageOff, Loader2,
  BadgeCheck, CheckCircle2, Calendar, X, Layers, User as UserIcon,
  ArrowRight, Heart, Users
} from "lucide-react";
import {
  api, type UserProfile, type Post, type Trip, type FollowStatus,
} from "@/lib/api/client";
import { env } from "@/lib/env";

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading explore…</div>}>
      <ExploreContent />
    </Suspense>
  );
}

function ExploreContent() {
  const params = useSearchParams();
  const initial = params?.get("q") ?? "";

  const [query, setQuery] = useState(initial);
  const [searching, setSearching] = useState(false);
  const [userResults, setUserResults] = useState<UserProfile[]>([]);
  const [tripResults, setTripResults] = useState<Trip[]>([]);
  const [tagResults, setTagResults] = useState<Post[]>([]);

  // Discover feeds (matching Flutter search_screen.dart:90-105)
  const [discover, setDiscover] = useState<Post[]>([]);
  const [tags, setTags] = useState<Array<{ tag: string; count: number }>>([]);
  const [agencies, setAgencies] = useState<UserProfile[]>([]);
  const [suggestedTrips, setSuggestedTrips] = useState<Trip[]>([]);
  const [loadingDiscover, setLoadingDiscover] = useState(true);

  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadDiscoverData = useCallback(() => {
    setLoadingDiscover(true);
    Promise.allSettled([
      api.getDiscoverFeed(24),
      api.getTrendingHashtags(),
      api.getSuggestedAgencies(10),
      api.getSuggestedTrips(8),
    ]).then(([d, t, a, tr]) => {
      if (d.status === "fulfilled") setDiscover(d.value);
      if (t.status === "fulfilled") setTags(t.value);
      if (a.status === "fulfilled") setAgencies(a.value);
      if (tr.status === "fulfilled") setSuggestedTrips(tr.value);
    }).finally(() => setLoadingDiscover(false));
  }, []);

  useEffect(() => {
    loadDiscoverData();
  }, [loadDiscoverData]);

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) {
      setUserResults([]);
      setTripResults([]);
      setTagResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    try {
      const cleanTag = trimmed.replace(/^#/, "").toLowerCase();
      const [users, trips, posts] = await Promise.allSettled([
        api.searchUsers(trimmed),
        api.search(trimmed).then((r) => r.trips),
        api.searchPostsByHashtag(cleanTag, 12),
      ]);
      setUserResults(users.status === "fulfilled" ? users.value : []);
      setTripResults(trips.status === "fulfilled" ? trips.value : []);
      setTagResults(posts.status === "fulfilled" ? posts.value : []);
    } finally {
      setSearching(false);
    }
  }, []);

  // Debounced search (250ms, matching Flutter search_screen.dart:132)
  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => runSearch(query), 250);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
  }, [query, runSearch]);

  const isSearching = query.trim().length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8 space-y-8">
      {/* Top Header & Search Bar */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-serif mb-4">
          Explore &amp; Discover 🌍
        </h1>

        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search travelers, trips, agencies, #hashtags…"
            aria-label="Search"
            className="w-full h-12 pl-11 pr-10 rounded-2xl bg-white border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 shadow-2xs transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
            >
              <X size={16} />
            </button>
          )}
          {searching && (
            <Loader2 size={16} className="absolute right-9 top-1/2 -translate-y-1/2 text-slate-400 animate-spin" />
          )}
        </div>
      </div>

      {isSearching ? (
        /* Unified Categorized Search Results (People, Trips, Hashtag Posts) */
        <SearchResultsView
          users={userResults}
          trips={tripResults}
          posts={tagResults}
          searching={searching}
          query={query}
        />
      ) : (
        /* Discover Feed Views (Matching Flutter search_screen.dart:309-625) */
        <div className="space-y-8">
          {/* 1. Verified Agencies Carousel (Horizontal) */}
          {(agencies.length > 0 || loadingDiscover) && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Verified Agencies</h2>
                <BadgeCheck size={16} className="text-blue-500" />
              </div>

              {loadingDiscover ? (
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="w-20 shrink-0 space-y-2 text-center animate-pulse">
                      <div className="w-14 h-14 rounded-full bg-slate-200 mx-auto" />
                      <div className="h-3 w-14 bg-slate-200 rounded mx-auto" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                  {agencies.map((agency) => {
                    const name = agency.displayName || agency.agencyName || agency.username || "Agency";
                    const avatar = agency.avatarUrl ? env.resolveMediaUrl(agency.avatarUrl) : null;
                    return (
                      <Link
                        key={agency.uid}
                        href={`/app/profile/${agency.uid}`}
                        className="w-20 shrink-0 flex flex-col items-center group text-center"
                      >
                        <div className="relative w-14 h-14 rounded-full bg-white ring-2 ring-slate-200 group-hover:ring-blue-500 transition-all flex items-center justify-center p-0.5 shadow-xs overflow-hidden">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={name}
                              className="w-full h-full object-cover object-center rounded-full bg-slate-50"
                            />
                          ) : (
                            <div className="w-full h-full rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                              <Building2 size={22} />
                            </div>
                          )}
                          <span className="absolute bottom-0 right-0 p-0.5 bg-white rounded-full shadow-2xs">
                            <BadgeCheck size={13} className="text-blue-500" />
                          </span>
                        </div>
                        <div className="flex items-center justify-center gap-0.5 mt-1.5 max-w-[76px]">
                          <span className="text-[11px] font-semibold text-slate-800 truncate text-center group-hover:text-blue-600 transition-colors">
                            {name}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* 2. Upcoming Expeditions Carousel ("Open to Join") */}
          {(suggestedTrips.length > 0 || loadingDiscover) && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Upcoming Trips</h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  <CheckCircle2 size={12} /> Open to Join
                </span>
              </div>

              {loadingDiscover ? (
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="w-44 h-36 rounded-2xl bg-slate-200 shrink-0 animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                  {suggestedTrips.map((trip) => {
                    const cover = trip.coverImageUrl ? env.resolveMediaUrl(trip.coverImageUrl) : null;
                    const dateFormatted = trip.startDate
                      ? new Date(trip.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                      : "Upcoming";
                    return (
                      <Link
                        key={trip.id}
                        href={`/app/trips/${trip.id}`}
                        className="relative w-44 h-36 rounded-2xl overflow-hidden shrink-0 group shadow-sm bg-slate-900 flex flex-col justify-between p-3 transition-transform hover:-translate-y-0.5"
                      >
                        {cover && (
                          <img
                            src={cover}
                            alt={trip.name}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                        {/* Top Date Badge */}
                        <div className="relative z-10 self-start">
                          <span className="px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1">
                            <Calendar size={10} /> {dateFormatted}
                          </span>
                        </div>

                        {/* Bottom Title & Location */}
                        <div className="relative z-10 text-white">
                          <p className="text-xs font-extrabold truncate">{trip.name}</p>
                          <p className="text-[11px] text-slate-300 truncate flex items-center gap-0.5 mt-0.5">
                            <MapPin size={10} className="shrink-0 text-slate-400" /> {trip.location}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* 3. Trending Hashtags Chips */}
          {tags.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold text-slate-900">
                Trending Hashtags
              </h2>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {tags.map((t) => (
                  <button
                    key={t.tag}
                    type="button"
                    onClick={() => {
                      const formatted = t.tag.startsWith("#") ? t.tag : `#${t.tag}`;
                      setQuery(formatted);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 text-xs font-bold text-sky-700 transition-colors shrink-0"
                  >
                    <Hash size={13} className="text-sky-500" />
                    <span>{t.tag.replace(/^#/, "")}</span>
                    <span className="text-[10px] text-sky-600/70 font-semibold">{t.count}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 4. Discover Community Photo Grid */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Compass size={18} className="text-sky-600" /> Discover Community
            </h2>

            {loadingDiscover ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" aria-busy="true">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="aspect-[4/5] rounded-2xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : discover.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
                <Compass size={32} className="mx-auto text-slate-300 mb-3" />
                <h3 className="font-bold text-slate-900 mb-1">Nothing to discover yet</h3>
                <p className="text-xs text-slate-500">Public posts from the community will appear here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {discover.map((p) => {
                  const media = p.imageUrl || p.imageUrls?.[0];
                  const hasMultiple = Boolean(p.imageUrls && p.imageUrls.length > 1);
                  return (
                    <Link
                      key={p.id}
                      href={`/app/posts/${p.id}`}
                      className="relative block aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100 group shadow-2xs"
                    >
                      {media ? (
                        <img
                          src={env.resolveMediaUrl(media)}
                          alt={p.caption || "Post"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <span className="w-full h-full grid place-items-center">
                          <ImageOff size={20} className="text-slate-300" />
                        </span>
                      )}

                      {/* Multi-photo badge */}
                      {hasMultiple && (
                        <span className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 backdrop-blur-xs text-white shadow-xs pointer-events-none">
                          <Layers size={13} />
                        </span>
                      )}

                      {/* Like Count & Caption Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3 text-white text-xs">
                        <p className="font-semibold line-clamp-1 flex-1 pr-2">{p.caption || p.location || "View post"}</p>
                        {p.likeCount > 0 && (
                          <span className="flex items-center gap-1 text-[11px] font-bold shrink-0">
                            <Heart size={12} fill="white" /> {p.likeCount}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Categorized Search Results ───────────────────────── */

function SearchResultsView({
  users,
  trips,
  posts,
  searching,
  query,
}: {
  users: UserProfile[];
  trips: Trip[];
  posts: Post[];
  searching: boolean;
  query: string;
}) {
  if (searching && !users.length && !trips.length && !posts.length) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 rounded-2xl bg-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!users.length && !trips.length && !posts.length) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
        <Search size={30} className="mx-auto text-slate-300 mb-3" />
        <h2 className="font-bold text-slate-900 mb-1">No results for “{query}”</h2>
        <p className="text-xs text-slate-500">Try searching for a different traveler, destination, or hashtag.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 1. People & Agencies */}
      {users.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
            <UserIcon size={14} /> People &amp; Agencies ({users.length})
          </h2>
          <ul className="space-y-2.5">
            {users.map((u) => (
              <ProfileRow key={u.uid} profile={u} />
            ))}
          </ul>
        </section>
      )}

      {/* 2. Upcoming Trips */}
      {trips.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
            <Compass size={14} /> Upcoming Trips ({trips.length})
          </h2>
          <ul className="space-y-2.5">
            {trips.map((t) => {
              const cover = t.coverImageUrl ? env.resolveMediaUrl(t.coverImageUrl) : null;
              return (
                <li key={t.id}>
                  <Link
                    href={`/app/trips/${t.id}`}
                    className="flex items-center gap-3.5 p-3.5 bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-2xs transition-all"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 grid place-items-center">
                      {cover ? (
                        <img src={cover} alt={t.name} className="w-full h-full object-cover" />
                      ) : (
                        <MapPin size={18} className="text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-slate-900 truncate">{t.name}</span>
                      <span className="block text-xs text-slate-500 truncate flex items-center gap-1 mt-0.5">
                        <MapPin size={11} className="text-slate-400 shrink-0" /> {t.location}
                      </span>
                    </div>
                    <ArrowRight size={16} className="text-slate-400 shrink-0" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 3. Hashtags & Community Posts */}
      {posts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
            <Hash size={14} /> Hashtags &amp; Community Posts ({posts.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {posts.map((p) => {
              const media = p.imageUrl || p.imageUrls?.[0];
              return (
                <Link
                  key={p.id}
                  href={`/app/posts/${p.id}`}
                  className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 group shadow-2xs"
                >
                  {media ? (
                    <img
                      src={env.resolveMediaUrl(media)}
                      alt={p.caption || "Post"}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="w-full h-full grid place-items-center">
                      <ImageOff size={20} className="text-slate-300" />
                    </span>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3 text-white text-xs">
                    <p className="font-semibold line-clamp-2">{p.caption || "View post"}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

/** Profile row with 3-state follow button */
function ProfileRow({ profile }: { profile: UserProfile }) {
  const [status, setStatus] = useState<FollowStatus>("none");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    api.getFollowStatus(profile.uid).then((s) => {
      if (alive) setStatus(s);
    }).catch(() => {});
    return () => {
      alive = false;
    };
  }, [profile.uid]);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    const prev = status;
    try {
      if (prev === "none") setStatus(await api.followProfile(profile.uid));
      else {
        await api.unfollowProfile(profile.uid);
        setStatus("none");
      }
    } catch {
      setStatus(prev);
    } finally {
      setBusy(false);
    }
  }

  const name = profile.agencyName || profile.displayName || profile.username || "Traveler";
  const avatar = profile.avatarUrl ? env.resolveMediaUrl(profile.avatarUrl) : null;
  const isAgency = profile.role === "agency";
  const label = status === "following" ? "Following ✓" : status === "pending" ? "Requested" : "Follow";

  return (
    <li className="flex items-center gap-3.5 p-3.5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
      <Link
        href={`/app/profile/${profile.uid}`}
        className="w-11 h-11 rounded-full bg-slate-100 overflow-hidden shrink-0 grid place-items-center ring-2 ring-slate-100"
      >
        {avatar ? (
          <img src={avatar} alt={name} className="w-full h-full object-cover" />
        ) : isAgency ? (
          <Building2 size={18} className="text-slate-400" />
        ) : (
          <span className="font-bold text-slate-500 text-sm">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
      </Link>

      <div className="flex-1 min-w-0">
        <Link
          href={`/app/profile/${profile.uid}`}
          className="text-sm font-bold text-slate-900 hover:text-blue-600 truncate flex items-center gap-1"
        >
          {name}
          {profile.isVerified && <BadgeCheck size={14} className="text-blue-500 shrink-0" />}
        </Link>
        {profile.username && (
          <span className="block text-xs text-slate-500 truncate">@{profile.username}</span>
        )}
      </div>

      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={status !== "none"}
        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50 shrink-0 ${
          status === "none"
            ? "bg-slate-900 text-white hover:bg-slate-800 shadow-2xs"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
        }`}
      >
        {label}
      </button>
    </li>
  );
}
