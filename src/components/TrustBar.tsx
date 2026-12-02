"use client";

import { motion } from "framer-motion";
import { Sparkles, Users, WifiOff, ShieldCheck } from "lucide-react";

// Honest, feature-based trust signals (no fabricated metrics).
const stats = [
    { icon: Sparkles, label: "AI-Powered Itineraries", color: "text-slate-600", bg: "bg-slate-50" },
    { icon: Users, label: "Real-Time Group Planning", color: "text-slate-600", bg: "bg-slate-50" },
    { icon: WifiOff, label: "Works Fully Offline", color: "text-slate-600", bg: "bg-slate-50" },
    { icon: ShieldCheck, label: "100% Free · No Ads · Private", color: "text-slate-600", bg: "bg-slate-50" },
];

export default function TrustBar() {
    return (
        <section className="relative bg-white/70 backdrop-blur-xl border-y border-slate-200/60 py-6 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    className="flex flex-wrap items-center justify-around gap-6 md:gap-8"
                >
                    {stats.map((stat) => (
                        <div key={stat.label} className="flex items-center gap-3 group">
                            <div className={`p-2 rounded-xl ${stat.bg} shadow-sm group-hover:scale-105 transition-transform`}>
                                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                            </div>
                            <span className="text-xs sm:text-sm font-bold text-slate-700 tracking-tight">
                                {stat.label}
                            </span>
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
