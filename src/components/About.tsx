"use client";

import { motion } from "framer-motion";
import { MapPin, Users, Sparkles, Heart, Shield, Sparkle } from "lucide-react";

const values = [
    {
        icon: MapPin,
        title: "Born from Real Travel",
        text: "We grew frustrated with chaotic WhatsApp chats, lost Google Sheets, and photos scattered across a dozen phones. So we built the single unified travel companion we always wanted.",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50",
    },
    {
        icon: Users,
        title: "Crafted for Groups",
        text: "From weekend getaways with 2 best friends to month-long expeditions with 20 college mates, WanderWith keeps everyone in sync with instant polls, live budget splitting, and shared albums.",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50",
    },
    {
        icon: Sparkles,
        title: "AI with True Utility",
        text: "Our AI doesn't just list tourist clichés. It analyzes local travel styles, builds practical hour-by-hour schedules, suggests hidden local gems, and respects your real-world budget.",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50",
    },
    {
        icon: Heart,
        title: "100% Free & Privacy-First",
        text: "No annoying banner ads. No subscription paywalls. No selling your personal travel history to brokers. WanderWith is free because great travel experiences shouldn't have barriers.",
        gradient: "from-slate-500 to-slate-500",
        bg: "bg-slate-50",
    },
];

export default function About() {
    return (
        <section id="about" className="relative bg-slate-50/50 py-24 md:py-36 overflow-hidden">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4 border border-slate-200/80">
                        <Sparkle className="w-3.5 h-3.5 text-slate-600" />
                        Our Mission
                    </div>
                    <h2 className="font-serif font-semibold text-3xl sm:text-4xl md:text-5xl text-slate-900 tracking-[-0.025em] mb-5">
                        We wanted to travel without the chaos.
                    </h2>
                    <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
                        Every great trip starts with pure excitement and too often ends with &ldquo;who owes what?&rdquo; and &ldquo;send me that photo.&rdquo;
                        We built WanderWith so the only thing you focus on is the adventure.
                    </p>
                </motion.div>

                {/* Values Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8 mb-16">
                    {values.map((v, i) => (
                        <motion.div
                            key={v.title}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ type: "spring", stiffness: 100, damping: 20, delay: i * 0.08 }}
                            className="flex gap-5 p-7 rounded-3xl border border-slate-200/70 bg-white/80 backdrop-blur-xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                        >
                            <div
                                className={`shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br ${v.gradient} flex items-center justify-center text-white shadow-md`}
                            >
                                <v.icon className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg mb-2 tracking-tight">{v.title}</h3>
                                <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed">{v.text}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Footer Tag */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 80, damping: 20 }}
                    className="text-center"
                >
                    <p className="text-slate-500 text-sm mb-1.5 font-medium">Crafted with passion in India 🇮🇳</p>
                    <a
                        href="mailto:wanderwithplan@gmail.com"
                        className="text-sm text-slate-600 font-semibold hover:text-slate-700 transition-colors"
                    >
                        wanderwithplan@gmail.com
                    </a>
                </motion.div>
            </div>
        </section>
    );
}
