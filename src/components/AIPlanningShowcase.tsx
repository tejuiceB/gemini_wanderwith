"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Sparkles, MapPin, Calendar, Info, Bot, ArrowRight, Zap, CheckCircle2 } from "lucide-react";
import PhoneMockup from "./PhoneMockup";

export default function AIPlanningShowcase() {
    const planningSteps = [
        {
            step: 1,
            title: "Describe Your Vision",
            description: "Simply tell the AI your destination, days, budget, and travel mood. Watch as it analyzes weather, distances, and local attractions in seconds.",
            screenshot: "/app_images/AI-Plan_1.jpeg",
            icon: Sparkles,
            badge: "Intelligent Input",
            pills: ["⚡ Sub-Second Prompting", "🎯 Multi-Day Optimization", "💰 Budget Allocation"],
        },
        {
            step: 2,
            title: "Day-by-Day Precision",
            description: "Receive a tailored timeline with morning to night stops, optimal transit paths, rest breaks, and curated dining suggestions.",
            screenshot: "/app_images/AI-Plan_2.jpeg",
            icon: Calendar,
            badge: "Seamless Schedule",
            pills: ["📅 Hour-by-Hour Timeline", "✨ Smart Alternative Stops", "🗺️ Direct Map Routing"],
        },
        {
            step: 3,
            title: "Explore Place Insights",
            description: "Tap any place in the itinerary to access local etiquette, emergency contacts, opening hours, estimated ticket costs, and photo galleries.",
            screenshot: "/app_images/AI-Plan_3.jpeg",
            icon: Info,
            badge: "Deep Intelligence",
            pills: ["📍 Offline Place Profiles", "💡 Local Etiquette Tips", "🎟️ Live Entry Fee Estimates"],
        },
    ];

    return (
        <section className="relative py-24 md:py-36 bg-gradient-to-b from-slate-50 via-slate-50/20 to-white overflow-hidden">
            {/* Ambient Lighting Orbs */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-slate-500/10 via-slate-500/8 to-slate-500/8 rounded-full blur-[140px] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    className="text-center mb-20 md:mb-28"
                >
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider mb-5 shadow-sm">
                        <Sparkles className="w-3.5 h-3.5" />
                        Next-Gen Intelligence
                    </div>

                    <h2 className="font-serif font-semibold text-3xl sm:text-5xl md:text-6xl text-slate-900 tracking-[-0.03em] leading-[1.08] mb-6">
                        Your Personal AI Travel Co-Pilot.
                    </h2>

                    <p className="text-slate-600 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        Let machine intelligence eliminate hours of tedious browser research. Personalized, actionable travel plans ready in seconds.
                    </p>
                </motion.div>

                {/* 3 Step Interactive Visual Flow */}
                <div className="space-y-24 md:space-y-36">
                    {planningSteps.map((step, index) => {
                        const Icon = step.icon;
                        const isEven = index % 2 === 0;

                        return (
                            <motion.div
                                key={step.step}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-60px" }}
                                transition={{ type: "spring", stiffness: 90, damping: 20 }}
                                className={`flex flex-col ${
                                    isEven ? "lg:flex-row" : "lg:flex-row-reverse"
                                } items-center justify-between gap-12 lg:gap-20`}
                            >
                                {/* Phone Mockup */}
                                <div className="flex-shrink-0 group">
                                    <div className="relative transition-transform duration-500 group-hover:scale-[1.02]">
                                        <PhoneMockup className="w-[260px] sm:w-[280px] md:w-[300px] shadow-[0_24px_50px_-12px_rgba(15,23,42,0.18)] rounded-[48px]">
                                            <Image
                                                src={step.screenshot}
                                                alt={step.title}
                                                fill
                                                className="object-cover"
                                                sizes="(max-width: 768px) 260px, 300px"
                                            />
                                        </PhoneMockup>
                                    </div>
                                </div>

                                {/* Content Details */}
                                <div className="flex-1 text-center lg:text-left max-w-xl">
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4 border border-slate-200/80 shadow-sm">
                                        <Icon className="w-3.5 h-3.5 text-slate-600" />
                                        <span>
                                            Step {step.step} • {step.badge}
                                        </span>
                                    </div>

                                    <h3 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl text-slate-900 tracking-[-0.025em] mb-4 leading-[1.15]">
                                        {step.title}
                                    </h3>

                                    <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6">
                                        {step.description}
                                    </p>

                                    {/* Feature Pills */}
                                    <div className="flex flex-wrap gap-2.5 justify-center lg:justify-start">
                                        {step.pills.map((pill) => (
                                            <span
                                                key={pill}
                                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-700 shadow-sm"
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5 text-slate-600" />
                                                {pill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* AI Guide Highlight Banner Card */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    className="mt-28 md:mt-36"
                >
                    <div className="glass-panel rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-lg max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-8 lg:gap-12">
                        <div className="flex-shrink-0">
                            <PhoneMockup className="w-[220px] sm:w-[240px] shadow-lg rounded-[40px]">
                                <Image
                                    src="/app_images/Ai_Travel_Guide.jpeg"
                                    alt="AI Travel Guide"
                                    fill
                                    className="object-cover"
                                    sizes="240px"
                                />
                            </PhoneMockup>
                        </div>

                        <div className="flex-1 text-center md:text-left">
                            <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-4">
                                <Bot className="w-4 h-4" />
                                Interactive AI Assistant
                            </div>

                            <h3 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl text-slate-900 mb-4 tracking-tight">
                                Meet your 24/7 in-trip travel companion.
                            </h3>

                            <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6">
                                Have spontaneous questions during your journey? Ask your AI Guide for nearby vegetarian restaurants, emergency contacts, local transit advice, or hidden viewpoints right inside the chat.
                            </p>

                            <a
                                href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="apple-button inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-slate-800 shadow-sm active:scale-95 transition-all"
                            >
                                <Sparkles className="w-4 h-4 text-slate-400" />
                                <span>Try AI Planner for Free</span>
                            </a>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
