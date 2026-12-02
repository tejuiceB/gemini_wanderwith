"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Destination } from "@/lib/destinationData";
import Footer from "@/components/Footer";
import {
    MapPin,
    Calendar,
    Wallet,
    Languages,
    Compass,
    Sparkles,
    CheckCircle2,
    Lightbulb,
    HelpCircle,
    ArrowRight,
    Coins,
    Star,
    Clock,
    Share2,
    ShieldCheck,
    Utensils,
    Gem,
    Backpack,
    Users,
    ChevronDown,
    ChevronUp,
    Bookmark,
    Sun,
    CloudSun,
    Navigation,
    Plane,
    Share,
    Check,
} from "lucide-react";

interface DestinationDetailClientProps {
    dest: Destination;
    related: Destination[];
}

export default function DestinationDetailClient({ dest, related }: DestinationDetailClientProps) {
    const [groupSize, setGroupSize] = useState<number>(4);
    const [selectedDay, setSelectedDay] = useState<number>(0);
    const [activeTab, setActiveTab] = useState<string>("overview");
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [copied, setCopied] = useState<boolean>(false);

    const sections = [
        { id: "overview", label: "Overview" },
        { id: "itinerary", label: "Day-by-Day Schedule" },
        { id: "budget", label: "Group Budget Splitter" },
        { id: "food-gems", label: "Food & Hidden Gems" },
        { id: "packing", label: "Packing Essentials" },
        { id: "faq", label: "FAQ" },
    ];

    const toggleFaq = (index: number) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    const handleShare = () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50/50">
            {/* Hero Header Banner */}
            <section className="relative pt-32 pb-16 md:pb-24 bg-white border-b border-slate-200/60 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-indigo-500/10 via-purple-500/8 to-teal-500/8 rounded-full blur-[140px] pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    {/* Breadcrumbs & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
                            <span>/</span>
                            <Link href="/destinations" className="hover:text-indigo-600 transition-colors">Destinations</Link>
                            <span>/</span>
                            <span className="text-slate-900">{dest.name}</span>
                        </nav>

                        <button
                            onClick={handleShare}
                            className="apple-button inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-semibold transition-all active:scale-95"
                        >
                            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share className="w-3.5 h-3.5" />}
                            <span>{copied ? "Link Copied!" : "Share Guide"}</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                        {/* Left Text Column */}
                        <div className="lg:col-span-7">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
                                <MapPin className="w-3.5 h-3.5" />
                                {dest.country} Travel Guide
                            </div>

                            <h1 className="font-serif font-extrabold text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-[-0.03em] leading-[1.08] mb-3">
                                Plan a Group Trip to {dest.name}
                            </h1>

                            <p className="text-indigo-600 font-bold text-lg mb-4">
                                {dest.tagline}
                            </p>

                            <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-8">
                                {dest.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-4">
                                <a
                                    href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="apple-button inline-flex items-center gap-2.5 bg-slate-900 text-white px-7 py-3.5 rounded-full text-sm font-semibold hover:bg-slate-800 shadow-md active:scale-95 transition-all"
                                >
                                    <Sparkles className="w-4 h-4 text-indigo-400" />
                                    <span>Generate {dest.name} AI Plan Free</span>
                                </a>
                                <a
                                    href="#itinerary"
                                    className="apple-button inline-flex items-center gap-2 bg-white border border-slate-200/80 text-slate-700 px-6 py-3.5 rounded-full text-sm font-semibold hover:bg-slate-50 shadow-sm active:scale-95 transition-all"
                                >
                                    <span>View Itinerary</span>
                                </a>
                            </div>
                        </div>

                        {/* Right Hero Cover Image */}
                        <div className="lg:col-span-5">
                            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl ring-1 ring-black/5 bg-slate-100 group">
                                <Image
                                    src={dest.image}
                                    alt={dest.imageAlt}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                    priority
                                    sizes="(max-width: 1024px) 100vw, 40vw"
                                />
                                <div className="absolute top-4 right-4 bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-white flex items-center gap-1.5 shadow-md">
                                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                    <span>{dest.rating} / 5.0 Rating</span>
                                </div>
                                <div className="absolute bottom-4 left-4 bg-slate-950/75 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium text-white/90 flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                                    <span>Recommended: {dest.idealDuration}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sticky Navigation Bar */}
            <div className="sticky top-16 z-30 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav
                        className="flex items-center gap-2 sm:gap-6 overflow-x-auto py-3 text-xs sm:text-sm font-semibold text-slate-600 [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]"
                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                    >
                        {sections.map((sec) => (
                            <a
                                key={sec.id}
                                href={`#${sec.id}`}
                                onClick={() => setActiveTab(sec.id)}
                                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full transition-colors ${
                                    activeTab === sec.id
                                        ? "bg-slate-900 text-white"
                                        : "hover:text-indigo-600"
                                }`}
                            >
                                {sec.label}
                            </a>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Quick Facts Strip & Weather Forecast Card */}
            <section id="overview" className="py-12 bg-white border-b border-slate-200/60 scroll-mt-32">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                        {[
                            { label: "Best Time to Visit", value: dest.bestTime, icon: Calendar, color: "text-indigo-600" },
                            { label: "Average Budget", value: dest.avgBudget, icon: Wallet, color: "text-emerald-600" },
                            { label: "Local Currency", value: dest.currency, icon: Coins, color: "text-amber-600" },
                            { label: "Spoken Languages", value: dest.language, icon: Languages, color: "text-purple-600" },
                        ].map((fact) => {
                            const Icon = fact.icon;
                            return (
                                <div key={fact.label} className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 text-center">
                                    <div className="inline-flex p-2 rounded-xl bg-white shadow-2xs mb-2">
                                        <Icon className={`w-4 h-4 ${fact.color}`} />
                                    </div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                        {fact.label}
                                    </p>
                                    <p className="text-sm font-bold text-slate-900">
                                        {fact.value}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Ideal For & Top Highlights */}
            <section className="py-16 md:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                        {/* Left: Ideal For Tags */}
                        <div className="lg:col-span-5 p-8 rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-sm">
                            <h2 className="font-serif font-extrabold text-2xl text-slate-900 tracking-tight mb-4">
                                Ideal Group Travelers
                            </h2>
                            <p className="text-slate-600 text-sm leading-relaxed mb-6">
                                {dest.name} is especially suited for these trip styles:
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {dest.idealFor.map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-100 text-indigo-700"
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Right: Key Highlights */}
                        <div className="lg:col-span-7 p-8 rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-sm">
                            <h2 className="font-serif font-extrabold text-2xl text-slate-900 tracking-tight mb-4">
                                Must-See Highlights
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {dest.highlights.map((h) => (
                                    <div key={h} className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60 text-xs sm:text-sm font-semibold text-slate-800">
                                        <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                                        <span>{h}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Interactive Day-by-Day Itinerary Tabs */}
            <section id="itinerary" className="py-16 md:py-24 bg-white border-y border-slate-200/60 scroll-mt-32">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4">
                            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                            Day-by-Day Schedule
                        </div>
                        <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-3">
                            Sample {dest.name} Group Itinerary
                        </h2>
                        <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
                            Automatically generated by WanderWith AI. Tap each day to inspect full activity timelines.
                        </p>
                    </div>

                    {/* Day Tabs Switcher */}
                    <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
                        {dest.itinerary.map((day, idx) => (
                            <button
                                key={day.day}
                                onClick={() => setSelectedDay(idx)}
                                className={`apple-button px-5 py-2.5 rounded-full text-xs font-bold transition-all active:scale-95 ${
                                    selectedDay === idx
                                        ? "bg-slate-900 text-white shadow-sm"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {day.day}: {day.title}
                            </button>
                        ))}
                    </div>

                    {/* Selected Day Timeline Card */}
                    {dest.itinerary[selectedDay] && (
                        <div className="p-8 rounded-3xl bg-slate-50/80 border border-slate-200/80 shadow-xs">
                            <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200/80">
                                <div>
                                    <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full mb-2 inline-block">
                                        {dest.itinerary[selectedDay].day}
                                    </span>
                                    <h3 className="font-serif font-bold text-2xl text-slate-900">
                                        {dest.itinerary[selectedDay].title}
                                    </h3>
                                </div>
                                <span className="text-xs font-semibold text-slate-500 hidden sm:inline-block">
                                    Day {selectedDay + 1} of {dest.itinerary.length}
                                </span>
                            </div>

                            <div className="space-y-4">
                                {dest.itinerary[selectedDay].activities.map((activity, i) => (
                                    <div key={i} className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-slate-200/70 shadow-2xs">
                                        <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 shrink-0 mt-0.5">
                                            <CheckCircle2 className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-slate-800 text-sm font-semibold leading-relaxed">
                                                {activity}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Interactive Group Budget Calculator & Table */}
            <section id="budget" className="py-16 md:py-24 scroll-mt-32">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-3">
                            {dest.name} Group Budget &amp; Split Estimator
                        </h2>
                        <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
                            Select your friend group size to calculate shared accommodations, food, and transport split limits.
                        </p>
                    </div>

                    {/* Group Size Selector Pill Controls */}
                    <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                            <Users className="w-4 h-4 text-indigo-600" />
                            <span>Select Group Size:</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {[2, 4, 6, 8, 10].map((size) => (
                                <button
                                    key={size}
                                    onClick={() => setGroupSize(size)}
                                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                                        groupSize === size
                                            ? "bg-indigo-600 text-white shadow-sm"
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                                >
                                    {size} Friends
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Budget Table */}
                    <div className="rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm bg-white">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-900 text-white text-xs font-bold uppercase tracking-wider">
                                    <th className="py-4 px-6">Expense Category</th>
                                    <th className="py-4 px-6 text-right">Per Person Estimate</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {dest.budgetBreakdown.map((item) => (
                                    <tr key={item.category} className="hover:bg-slate-50/50">
                                        <td className="py-4 px-6 font-semibold text-slate-900">
                                            {item.category}
                                        </td>
                                        <td className="py-4 px-6 text-right font-medium text-slate-600">
                                            {item.range}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* Local Food & Secret Hidden Gems */}
            <section id="food-gems" className="py-16 md:py-24 bg-white border-y border-slate-200/60 scroll-mt-32">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
                        {/* Food & Cuisine */}
                        <div className="p-8 rounded-3xl bg-amber-50/50 border border-amber-100">
                            <div className="flex items-center gap-2.5 mb-6">
                                <div className="p-2 rounded-xl bg-amber-100 text-amber-800 font-bold">
                                    <Utensils className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="font-serif font-bold text-2xl text-slate-900">
                                        Must-Try Local Food in {dest.name}
                                    </h2>
                                    <p className="text-xs text-slate-500">Authentic regional dishes &amp; culinary icons.</p>
                                </div>
                            </div>
                            <ul className="space-y-3">
                                {dest.localFood.map((dish) => (
                                    <li key={dish} className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-amber-200/60 shadow-2xs text-sm font-semibold text-slate-800">
                                        <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                                        <span>{dish}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Hidden Gems */}
                        <div className="p-8 rounded-3xl bg-purple-50/50 border border-purple-100">
                            <div className="flex items-center gap-2.5 mb-6">
                                <div className="p-2 rounded-xl bg-purple-100 text-purple-800 font-bold">
                                    <Gem className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="font-serif font-bold text-2xl text-slate-900">
                                        Secret Hidden Gems
                                    </h2>
                                    <p className="text-xs text-slate-500">Off-the-beaten-path spots for group adventures.</p>
                                </div>
                            </div>
                            <ul className="space-y-3">
                                {dest.hiddenGems.map((gem) => (
                                    <li key={gem} className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-purple-200/60 shadow-2xs text-sm font-semibold text-slate-800">
                                        <Compass className="w-4 h-4 text-purple-600 shrink-0" />
                                        <span>{gem}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* Packing Essentials Checklist */}
            <section id="packing" className="py-16 md:py-24 scroll-mt-32">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="p-8 rounded-3xl bg-white border border-slate-200/80 shadow-sm">
                        <div className="flex items-center gap-2.5 mb-6">
                            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                                <Backpack className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="font-serif font-extrabold text-2xl text-slate-900 tracking-tight">
                                    Packing Essentials for {dest.name}
                                </h2>
                                <p className="text-xs text-slate-500">Recommended gear generated by WanderWith AI for your destination.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {dest.packingEssentials.map((item) => (
                                <div key={item} className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/60 text-sm font-semibold text-slate-800">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Accordions */}
            <section id="faq" className="py-16 md:py-24 bg-white border-t border-slate-200/60 scroll-mt-32">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-3">
                            {dest.name} Frequently Asked Questions
                        </h2>
                        <p className="text-slate-600 text-sm sm:text-base">
                            Everything you need to know before booking your trip.
                        </p>
                    </div>

                    <div className="space-y-4">
                        {dest.faq.map((f, i) => (
                            <div key={f.q} className="rounded-3xl bg-slate-50 border border-slate-200/80 overflow-hidden transition-all">
                                <button
                                    onClick={() => toggleFaq(i)}
                                    className="w-full text-left p-6 flex items-center justify-between gap-4 font-bold text-slate-900 text-base"
                                >
                                    <span>{f.q}</span>
                                    {openFaq === i ? <ChevronUp className="w-5 h-5 text-indigo-600 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
                                </button>
                                {openFaq === i && (
                                    <div className="px-6 pb-6 text-slate-600 text-sm leading-relaxed border-t border-slate-200/60 pt-4">
                                        {f.a}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Related Destinations Carousel / Grid */}
            {related.length > 0 && (
                <section className="py-16 md:py-24 bg-slate-50 border-t border-slate-200/60">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="font-serif font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                                    Explore Similar Destinations
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-500">Popular getaways recommended for group travel.</p>
                            </div>
                            <Link href="/destinations" className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1">
                                View All <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            {related.map((rel) => (
                                <Link
                                    key={rel.slug}
                                    href={`/destinations/${rel.slug}`}
                                    className="group p-5 rounded-3xl bg-white border border-slate-200/70 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-4">
                                            <Image
                                                src={rel.image}
                                                alt={rel.imageAlt}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        </div>
                                        <h3 className="font-serif font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors">
                                            {rel.name}
                                        </h3>
                                        <p className="text-slate-500 text-xs line-clamp-2 mt-1">
                                            {rel.tagline}
                                        </p>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-indigo-600 flex items-center justify-between">
                                        <span>Explore Guide</span>
                                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Final CTA */}
            <section className="py-20 md:py-28 text-center bg-slate-950 text-white relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <h2 className="font-serif font-extrabold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight mb-4">
                        Plan your {dest.name} vacation with friends.
                    </h2>
                    <p className="text-slate-400 text-base sm:text-lg mb-8 max-w-xl mx-auto">
                        Use WanderWith&apos;s AI to generate a custom {dest.name} itinerary, vote on beach shacks, track expenses, and create unforgettable memories.
                    </p>
                    <a
                        href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="apple-button inline-flex items-center gap-2.5 bg-white text-slate-900 px-8 py-4 rounded-full text-base font-bold hover:bg-slate-100 shadow-xl active:scale-95 transition-all"
                    >
                        <Sparkles className="w-4 h-4 text-indigo-600" />
                        <span>Plan {dest.name} Trip Free</span>
                    </a>
                </div>
            </section>
            <Footer />
        </main>
    );
}
