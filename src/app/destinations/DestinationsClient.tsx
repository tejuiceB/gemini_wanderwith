"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Destination } from "@/lib/destinationData";
import { Search, MapPin, Calendar, Wallet, ArrowRight, X, Star, Clock, Sparkles, Flame, Compass } from "lucide-react";

interface DestinationsClientProps {
    destinations: Destination[];
}

export default function DestinationsClient({ destinations }: DestinationsClientProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeFilter, setActiveFilter] = useState("All");

    const featured = destinations.find((d) => d.slug === "goa") || destinations[0];

    const filterCounts = {
        All: destinations.length,
        India: destinations.filter((d) => d.country === "India").length,
        International: destinations.filter((d) => d.country !== "India").length,
        Beach: destinations.filter((d) => d.idealFor.some((t) => t.toLowerCase().includes("beach") || t.toLowerCase().includes("coast"))).length,
        Mountain: destinations.filter((d) => d.idealFor.some((t) => t.toLowerCase().includes("mountain") || t.toLowerCase().includes("snow") || t.toLowerCase().includes("trek"))).length,
        Heritage: destinations.filter((d) => d.idealFor.some((t) => t.toLowerCase().includes("culture") || t.toLowerCase().includes("heritage") || t.toLowerCase().includes("history"))).length,
        Adventure: destinations.filter((d) => d.idealFor.some((t) => t.toLowerCase().includes("adventure") || t.toLowerCase().includes("water sports"))).length,
    };

    const filterCategories = [
        { id: "All", label: "All Destinations", count: filterCounts.All },
        { id: "India", label: "India", count: filterCounts.India },
        { id: "International", label: "International", count: filterCounts.International },
        { id: "Beach", label: "Beaches", count: filterCounts.Beach },
        { id: "Mountain", label: "Mountains", count: filterCounts.Mountain },
        { id: "Heritage", label: "Heritage", count: filterCounts.Heritage },
        { id: "Adventure", label: "Adventure", count: filterCounts.Adventure },
    ];

    const filtered = destinations.filter((dest) => {
        const matchesSearch =
            dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            dest.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
            dest.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
            dest.idealFor.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

        if (!matchesSearch) return false;

        if (activeFilter === "All") return true;
        if (activeFilter === "India") return dest.country === "India";
        if (activeFilter === "International") return dest.country !== "India";
        if (activeFilter === "Beach") {
            return dest.idealFor.some((t) => t.toLowerCase().includes("beach") || t.toLowerCase().includes("coast"));
        }
        if (activeFilter === "Mountain") {
            return dest.idealFor.some((t) => t.toLowerCase().includes("mountain") || t.toLowerCase().includes("snow") || t.toLowerCase().includes("trek"));
        }
        if (activeFilter === "Heritage") {
            return dest.idealFor.some((t) => t.toLowerCase().includes("culture") || t.toLowerCase().includes("heritage") || t.toLowerCase().includes("history"));
        }
        if (activeFilter === "Adventure") {
            return dest.idealFor.some((t) => t.toLowerCase().includes("adventure") || t.toLowerCase().includes("water sports"));
        }

        return true;
    });

    return (
        <section className="py-12 md:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Spotlight Featured Banner */}
                {featured && !searchQuery && activeFilter === "All" && (
                    <div className="mb-16">
                        <Link
                            href={`/destinations/${featured.slug}`}
                            className="group relative block rounded-3xl overflow-hidden shadow-xl ring-1 ring-black/5 bg-slate-900"
                        >
                            <div className="relative aspect-[21/9] min-h-[340px] sm:min-h-[400px] w-full overflow-hidden">
                                <Image
                                    src={featured.image}
                                    alt={featured.imageAlt}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                    priority
                                    sizes="100vw"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

                                <div className="absolute bottom-0 inset-x-0 p-6 sm:p-10 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                                    <div className="max-w-2xl">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3 backdrop-blur-md">
                                            <Flame className="w-3.5 h-3.5" />
                                            Featured Group Destination
                                        </div>
                                        <h2 className="font-serif font-extrabold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight mb-2">
                                            {featured.name}, {featured.country}
                                        </h2>
                                        <p className="text-slate-200 text-sm sm:text-base line-clamp-2 mb-4">
                                            {featured.description}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                                            <span className="flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                                                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                                                {featured.bestTime}
                                            </span>
                                            <span className="flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                                                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                                                {featured.avgBudget}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="shrink-0">
                                        <span className="apple-button inline-flex items-center gap-2 bg-white text-slate-900 px-6 py-3.5 rounded-full text-sm font-bold shadow-lg group-hover:bg-slate-100 transition-colors">
                                            <span>Explore {featured.name} Guide</span>
                                            <ArrowRight className="w-4 h-4 text-indigo-600 group-hover:translate-x-1 transition-transform" />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </div>
                )}

                {/* Search & Tag Filter Bar */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-10">
                    {/* Instant Search Bar */}
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search destinations by name, country, or vibe..."
                            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white border border-slate-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all shadow-sm"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {/* Filter Category Chips */}
                    <div
                        className="flex flex-wrap gap-2 items-center overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]"
                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                    >
                        {filterCategories.map((cat) => {
                            const isSelected = activeFilter === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveFilter(cat.id)}
                                    className={`apple-button px-4 py-2 rounded-full text-xs font-semibold tracking-tight transition-all duration-150 active:scale-95 flex items-center gap-1.5 ${
                                        isSelected
                                            ? "bg-slate-900 text-white shadow-sm ring-1 ring-slate-900"
                                            : "bg-white/80 border border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                                    }`}
                                >
                                    <span>{cat.label}</span>
                                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                                        isSelected ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                                    }`}>
                                        {cat.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Destinations Bento Photo Grid */}
                {filtered.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        {filtered.map((dest) => (
                            <Link
                                key={dest.slug}
                                href={`/destinations/${dest.slug}`}
                                className="group p-5 sm:p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-sm hover:shadow-[0_20px_48px_-12px_rgba(15,23,42,0.12)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
                            >
                                <div>
                                    {/* High-Resolution Destination Cover Image */}
                                    <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 mb-5 ring-1 ring-black/5">
                                        <Image
                                            src={dest.image}
                                            alt={dest.imageAlt}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                                        {/* Country Badge */}
                                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1">
                                            <MapPin className="w-3 h-3 text-indigo-600" />
                                            <span>{dest.country}</span>
                                        </div>

                                        {/* Rating Badge */}
                                        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold text-white flex items-center gap-1 shadow-sm">
                                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                            <span>{dest.rating}</span>
                                        </div>

                                        {/* Ideal Duration Floating Badge */}
                                        <div className="absolute bottom-3 left-3 bg-slate-950/75 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-semibold text-white/90 flex items-center gap-1">
                                            <Clock className="w-3 h-3 text-indigo-400" />
                                            <span>{dest.idealDuration}</span>
                                        </div>
                                    </div>

                                    {/* Destination Title & Tagline */}
                                    <div className="mb-3">
                                        <h3 className="font-serif font-extrabold text-2xl text-slate-900 group-hover:text-indigo-600 transition-colors tracking-tight mb-1.5">
                                            {dest.name}
                                        </h3>
                                        <p className="text-slate-600 text-sm leading-relaxed line-clamp-2">
                                            {dest.tagline}
                                        </p>
                                    </div>

                                    {/* Travel Metadata Strip */}
                                    <div className="space-y-2 mb-5 text-xs text-slate-500 bg-slate-50/80 p-3 rounded-2xl border border-slate-100">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                                            <span className="truncate"><strong>Best Time:</strong> {dest.bestTime}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Wallet className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                            <span className="truncate"><strong>Budget:</strong> {dest.avgBudget}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap gap-1.5">
                                        {dest.idealFor.slice(0, 2).map((tag) => (
                                            <span
                                                key={tag}
                                                className="px-2.5 py-0.5 bg-slate-100 rounded-full text-[11px] font-semibold text-slate-600"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <span className="text-xs font-bold text-indigo-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                        Explore Guide <ArrowRight className="w-3 h-3" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
                        <p className="text-slate-600 font-medium">
                            No destinations found matching &ldquo;{searchQuery}&rdquo;.
                        </p>
                        <button
                            onClick={() => { setSearchQuery(""); setActiveFilter("All"); }}
                            className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-full text-xs font-semibold"
                        >
                            Reset Search Filters
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}
