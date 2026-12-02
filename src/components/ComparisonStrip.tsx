"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, ArrowRight, Sparkles } from "lucide-react";

const allInOne = [
    "AI day-by-day itinerary generator",
    "Real-time group chat, polls & voting",
    "Shared budgets & fair expense splitting",
    "Collaborative planning with friends",
    "Offline access to every trip",
    "Travel-agency dashboard & public trips",
    "100% free — no ads, privacy-first",
];

const comparisons = [
    { name: "WanderWith vs Wanderlog", href: "/alternatives/wanderlog", blurb: "A free Wanderlog alternative with built-in group chat and AI planning." },
    { name: "WanderWith vs TripIt", href: "/alternatives/tripit", blurb: "Beyond business itineraries — collaborative, social group travel." },
    { name: "WanderWith vs Google Travel", href: "/alternatives/google-travel", blurb: "Real collaborative planning, not just browsing and bookings." },
    { name: "WanderWith vs TripAdvisor", href: "/alternatives/tripadvisor", blurb: "Plan and organize the whole trip, not just read reviews." },
];

export default function ComparisonStrip() {
    return (
        <section className="relative bg-gradient-to-b from-white via-slate-50/40 to-white py-20 md:py-28 overflow-hidden">
            <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-gradient-to-tr from-slate-500/8 to-slate-500/8 rounded-full blur-[130px] pointer-events-none" />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    className="text-center max-w-2xl mx-auto mb-14"
                >
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider mb-5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Why WanderWith
                    </div>
                    <h2 className="font-serif font-semibold text-3xl sm:text-4xl md:text-5xl text-slate-900 tracking-[-0.03em] leading-[1.1] mb-5">
                        One app instead of five
                    </h2>
                    <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                        Most travelers juggle a separate app for itineraries, chat, budgets, and bookings.
                        WanderWith brings it all together — and it&apos;s completely free.
                    </p>
                </motion.div>

                <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                    {/* All-in-one checklist */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", stiffness: 80, damping: 20 }}
                        className="glass-panel rounded-3xl p-8 md:p-10"
                    >
                        <h3 className="text-lg font-bold text-slate-900 mb-6">Everything in one place</h3>
                        <ul className="space-y-4">
                            {allInOne.map((item) => (
                                <li key={item} className="flex items-start gap-3">
                                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-600 shrink-0 mt-0.5">
                                        <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                    </span>
                                    <span className="text-slate-700 text-[15px] leading-snug">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Comparison links */}
                    <div className="grid sm:grid-cols-2 gap-4">
                        {comparisons.map((c, i) => (
                            <motion.div
                                key={c.href}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ type: "spring", stiffness: 80, damping: 20, delay: i * 0.06 }}
                            >
                                <Link
                                    href={c.href}
                                    className="apple-card-hover group flex flex-col h-full bg-white border border-slate-200/80 rounded-2xl p-6 hover:border-slate-200"
                                >
                                    <h3 className="text-[15px] font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                                        {c.name}
                                    </h3>
                                    <p className="text-[13px] text-slate-500 leading-snug mb-4 flex-1">{c.blurb}</p>
                                    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-slate-600 group-hover:gap-2 transition-all">
                                        See the comparison
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </span>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
