"use client";

import { motion } from "framer-motion";
import { Download, Sparkles, Plane, ArrowRight } from "lucide-react";

const steps = [
    {
        num: "01",
        icon: Download,
        title: "Download the App",
        desc: "Get WanderWith free on Android. Instant 1-tap sign-in with Google. No complex setup or hidden subscription walls.",
        gradient: "from-slate-500 to-slate-500",
        ring: "ring-slate-500/20",
    },
    {
        num: "02",
        icon: Sparkles,
        title: "Generate AI Itinerary",
        desc: "Tell our AI where you want to explore. Receive a full day-by-day plan with activities, timings, and local budgets in seconds.",
        gradient: "from-slate-500 to-slate-500",
        ring: "ring-slate-500/20",
    },
    {
        num: "03",
        icon: Plane,
        title: "Collaborate & Travel",
        desc: "Invite friends via link, vote on dinner spots, chat in real-time, split expenses, and access your itinerary even offline.",
        gradient: "from-slate-500 to-slate-500",
        ring: "ring-slate-500/20",
    },
];

export default function HowItWorks() {
    return (
        <section id="how-it-works" className="relative bg-slate-950 py-24 md:py-36 overflow-hidden">
            {/* Ambient Background Light Orbs */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-slate-500/10 rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[600px] h-[400px] bg-slate-500/8 rounded-full blur-[140px] pointer-events-none" />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    className="text-center mb-20"
                >
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold uppercase tracking-wider mb-4">
                        <Sparkles className="w-3.5 h-3.5 text-slate-400" />
                        Frictionless Process
                    </div>
                    <h2 className="font-serif font-semibold text-3xl sm:text-4xl md:text-5xl text-white tracking-[-0.025em] mb-4">
                        Three steps to your next journey.
                    </h2>
                    <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
                        No steep learning curve. From idea to synchronized group departure in minutes.
                    </p>
                </motion.div>

                {/* 3 Step Cards with Glowing Timeline */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 relative">
                    {/* Connecting Timeline Gradient Bar (Desktop) */}
                    <div className="hidden md:block absolute top-[90px] left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-slate-500/40 via-slate-500/40 to-slate-500/40 z-0" />

                    {steps.map((step, i) => (
                        <motion.div
                            key={step.num}
                            initial={{ opacity: 0, y: 28 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ type: "spring", stiffness: 100, damping: 20, delay: i * 0.12 }}
                            className="relative z-10 p-8 rounded-3xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-2xl text-center group hover:border-slate-700 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.5)]"
                        >
                            {/* Step Badge Icon */}
                            <div
                                className={`mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center mb-6 shadow-lg shadow-black/30 ring-4 ${step.ring} group-hover:scale-105 transition-transform duration-300`}
                            >
                                <step.icon className="w-7 h-7 text-white" />
                            </div>

                            <span className="block text-[11px] font-bold text-slate-400 tracking-widest uppercase mb-2">
                                Step {step.num}
                            </span>
                            <h3 className="font-bold text-xl text-white mb-3 tracking-tight">
                                {step.title}
                            </h3>
                            <p className="text-slate-400 text-sm sm:text-[15px] leading-relaxed">
                                {step.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
