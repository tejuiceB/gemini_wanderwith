"use client";

import { motion } from "framer-motion";
import PhoneMockup from "./PhoneMockup";
import { GooglePlayBadge, AppStoreBadge } from "./StoreBadges";
import { Sparkles, ShieldCheck, Users, MapPin } from "lucide-react";

export default function Hero() {
    return (
        <section className="relative bg-gradient-to-b from-slate-50/50 via-white to-slate-50/30 pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden">
            {/* Ambient Apple-grade radiant background glow */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-gradient-to-tr from-slate-500/10 via-slate-500/8 to-slate-500/8 rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute top-1/3 -right-40 w-[400px] h-[400px] bg-slate-500/6 rounded-full blur-[120px] pointer-events-none" />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16 xl:gap-20">
                    {/* Left Copy & Actions */}
                    <div className="flex-1 text-center lg:text-left max-w-2xl mx-auto lg:mx-0">
                        {/* Pill Badge */}
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: "spring", stiffness: 120, damping: 20 }}
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium tracking-wide mb-7 shadow-sm"
                        >
                            <Sparkles className="w-3.5 h-3.5 text-slate-900" />
                            <span>AI-Powered Group Trip Planning</span>
                        </motion.div>

                        {/* Hero Display Heading */}
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: "spring", stiffness: 90, damping: 20, delay: 0.08 }}
                            className="font-serif font-semibold text-[2.75rem] sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-[4.5rem] text-slate-900 leading-[1.04] tracking-[-0.04em] mb-6"
                        >
                            Free AI Trip Planner &amp;{" "}
                            <span className="text-slate-400">Itinerary Maker</span>
                        </motion.h1>

                        {/* Subheadline */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: "spring", stiffness: 90, damping: 20, delay: 0.16 }}
                            className="text-base sm:text-lg md:text-xl text-slate-600 leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0 font-normal tracking-[-0.01em]"
                        >
                            Plan trips with friends, create day-by-day itineraries, explore destinations, track budgets, and share travel memories — all in one free app. No ads, no paywalls.
                        </motion.p>

                        {/* Store Badges */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: "spring", stiffness: 90, damping: 20, delay: 0.24 }}
                            className="flex flex-wrap gap-3.5 justify-center lg:justify-start items-center"
                        >
                            <GooglePlayBadge />
                            <AppStoreBadge comingSoon />
                        </motion.div>

                        {/* Feature Badges Row */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="mt-8 pt-6 border-t border-slate-200/60 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-slate-500 font-medium"
                        >
                            <div className="flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-slate-600" />
                                <span>No Ads & Privacy First</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Users className="w-4 h-4 text-slate-600" />
                                <span>Real-time Group Sync</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 text-slate-600" />
                                <span>Offline Trip Access</span>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right Interactive Phone Mockup */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 70, damping: 20, delay: 0.2 }}
                        className="flex-shrink-0 relative group"
                    >
                        {/* Ambient glow behind mockup */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-slate-500/20 to-slate-500/20 rounded-[50px] blur-3xl -z-10 group-hover:opacity-100 transition-opacity duration-500" />

                        <div className="transition-transform duration-500 group-hover:-translate-y-2">
                            <PhoneMockup className="w-[260px] sm:w-[280px] md:w-[310px] shadow-[0_24px_64px_-12px_rgba(15,23,42,0.22)] rounded-[48px]">
                                <video
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    className="absolute inset-0 w-full h-full object-cover"
                                    poster="/app_images/home.jpeg"
                                >
                                    <source src="/app_images/trip planner.mp4" type="video/mp4" />
                                </video>
                            </PhoneMockup>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
