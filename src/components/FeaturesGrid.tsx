"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronDown,
    ChevronUp,
    Sparkles,
    Users,
    MessageSquare,
    Wallet,
    Link2,
    BarChart3,
    Image as ImageIcon,
    Globe,
    Shield,
    Compass,
    CheckCircle2,
} from "lucide-react";

const features = [
    {
        icon: Sparkles,
        title: "AI Itineraries",
        desc: "Generate complete day-by-day plans in seconds tailored to your budget, pace, and travel style.",
        badge: "AI Powered",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50/80",
        iconColor: "text-slate-600",
        featured: true,
    },
    {
        icon: Users,
        title: "Real-time Group Sync",
        desc: "Invite friends via link or QR code. Vote on activities and collaborate simultaneously.",
        badge: "Collaborative",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50/80",
        iconColor: "text-slate-600",
    },
    {
        icon: MessageSquare,
        title: "Built-in Trip Chat",
        desc: "In-trip group messaging with audio snippets, message pinning, polls, and media sharing.",
        badge: "Real-time",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50/80",
        iconColor: "text-slate-600",
    },
    {
        icon: Wallet,
        title: "Budget & Expense Split",
        desc: "Track shared expenditures, split multi-currency costs fairly, and monitor real-time group balances.",
        badge: "Finance",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50/80",
        iconColor: "text-slate-600",
    },
    {
        icon: Link2,
        title: "Smart Booking Links",
        desc: "Save hotel vouchers, flight tickets, and Google Maps pins in one unified offline hub.",
        badge: "Organization",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50/80",
        iconColor: "text-slate-600",
    },
    {
        icon: BarChart3,
        title: "Group Polls & Voting",
        desc: "Can't agree on dinner or destinations? Create instant group polls and let democracy decide.",
        badge: "Consensus",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50/80",
        iconColor: "text-slate-600",
    },
    {
        icon: ImageIcon,
        title: "Shared Media Gallery",
        desc: "High-resolution photo albums for every trip. Shared memories stay together in one cloud vault.",
        badge: "Memories",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50/80",
        iconColor: "text-slate-600",
    },
    {
        icon: Globe,
        title: "Travel Agency Dashboard",
        desc: "Agencies can curate packages, manage verified clients, and broadcast public expeditions.",
        badge: "Pro Tools",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50/80",
        iconColor: "text-slate-600",
    },
    {
        icon: Shield,
        title: "100% Privacy & Security",
        desc: "Zero tracking, zero ads, and end-to-end encrypted user profiles. Your data is strictly yours.",
        badge: "Privacy First",
        gradient: "from-slate-600 to-slate-900",
        bg: "bg-slate-100/80",
        iconColor: "text-slate-800",
    },
];

function FeatureCard({ f, i }: { f: (typeof features)[number]; i: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ type: "spring", stiffness: 120, damping: 20, delay: i * 0.04 }}
            className={`group relative p-6 sm:p-7 rounded-3xl border border-slate-200/70 bg-white/80 backdrop-blur-xl overflow-hidden transition-all duration-300 hover:shadow-[0_16px_40px_-12px_rgba(15,23,42,0.08)] hover:-translate-y-1.5 hover:border-slate-500/30 ${
                f.featured ? "sm:col-span-2 lg:col-span-2 bg-gradient-to-br from-white/95 via-slate-50/30 to-white/90" : ""
            }`}
        >
            {/* Top edge light highlight */}
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent opacity-80" />

            {/* Glowing gradient indicator on hover */}
            <div
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
            />

            <div className="flex items-center justify-between mb-5">
                <div className={`p-3 rounded-2xl ${f.bg} ring-1 ring-black/5 shadow-sm group-hover:scale-105 transition-transform`}>
                    <f.icon className={`w-5 h-5 ${f.iconColor}`} />
                </div>
                <span className="text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full bg-slate-100/80 text-slate-600 border border-slate-200/60">
                    {f.badge}
                </span>
            </div>

            <h3 className="font-bold text-slate-900 text-lg sm:text-xl mb-2 tracking-tight flex items-center gap-2">
                {f.title}
                {f.featured && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        <Sparkles className="w-3 h-3" /> Featured
                    </span>
                )}
            </h3>

            <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed tracking-[-0.01em]">
                {f.desc}
            </p>
        </motion.div>
    );
}

export default function FeaturesGrid() {
    const [expanded, setExpanded] = useState(false);

    return (
        <section id="features" className="relative bg-slate-50/50 py-24 md:py-32 overflow-hidden">
            {/* Ambient Background Light */}
            <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-slate-500/5 rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-slate-500/5 rounded-full blur-[140px] pointer-events-none" />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4 border border-slate-200/80">
                        <Compass className="w-3.5 h-3.5 text-slate-600" />
                        Comprehensive Toolkit
                    </div>
                    <h2 className="font-serif font-semibold text-3xl sm:text-4xl md:text-5xl text-slate-900 tracking-[-0.025em] mb-4">
                        Everything you need to travel smarter.
                    </h2>
                    <p className="text-slate-600 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        From AI-crafted itineraries to live group coordination - one unified app replaces messy spreadsheets and disjointed group chats.
                    </p>
                </motion.div>

                {/* Apple Bento Grid */}
                <div className="relative">
                    <div
                        className={`transition-[max-height] duration-700 ease-in-out overflow-hidden ${
                            expanded ? "max-h-[3000px]" : "max-h-[640px] md:max-h-[560px]"
                        }`}
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                            {features.map((f, i) => (
                                <FeatureCard key={f.title} f={f} i={i} />
                            ))}
                        </div>
                    </div>

                    {/* Gradient Fade for Collapsed State */}
                    {!expanded && (
                        <div className="absolute bottom-0 inset-x-0 h-44 bg-gradient-to-t from-slate-50 via-slate-50/95 to-transparent pointer-events-none" />
                    )}
                </div>

                {/* Show More / Show Less Button */}
                <div className="flex justify-center mt-6 relative z-10">
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="apple-button inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/90 backdrop-blur-xl border border-slate-200/80 text-sm font-semibold text-slate-900 shadow-sm hover:shadow-md hover:border-slate-500/30 transition-all active:scale-95"
                    >
                        {expanded ? (
                            <>
                                Show Less Features <ChevronUp className="w-4 h-4 text-slate-500" />
                            </>
                        ) : (
                            <>
                                Explore All Features <ChevronDown className="w-4 h-4 text-slate-500" />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </section>
    );
}
