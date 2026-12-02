"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles, ShieldCheck } from "lucide-react";
import { GooglePlayBadge, AppStoreBadge } from "./StoreBadges";

export default function FinalCTA() {
    return (
        <section className="relative bg-slate-950 py-24 md:py-36 overflow-hidden">
            {/* Ambient Radiant Center Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full bg-gradient-to-tr from-slate-500/15 via-slate-500/10 to-slate-500/10 blur-[140px] pointer-events-none" />

            <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                >
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold uppercase tracking-wider mb-6">
                        <Sparkles className="w-3.5 h-3.5 text-slate-400" />
                        Start Exploring Today
                    </div>

                    <h2 className="font-serif font-semibold text-3xl sm:text-5xl md:text-6xl text-white tracking-[-0.03em] leading-[1.08] mb-6">
                        Ready to plan your next great adventure?
                    </h2>

                    <p className="text-slate-400 text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
                        Download WanderWith for free and start organizing memorable trips with friends, family, or solo.
                    </p>

                    <div className="flex flex-wrap gap-4 justify-center items-center mb-8">
                        <GooglePlayBadge />
                        <AppStoreBadge comingSoon />
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-medium">
                        <div className="flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-slate-400" />
                            <span>100% Free & No Ads</span>
                        </div>
                        <span>•</span>
                        <span>Available on Android</span>
                        <span>•</span>
                        <a
                            href="mailto:wanderwithplan@gmail.com"
                            className="hover:text-white transition-colors underline underline-offset-4"
                        >
                            Contact Support
                        </a>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
