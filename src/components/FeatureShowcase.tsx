"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import PhoneMockup from "./PhoneMockup";
import { Sparkles, Users, Briefcase, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";

const showcases = [
    {
        badge: "AI Planning Engine",
        icon: Sparkles,
        title: "Your intuitive AI travel co-pilot.",
        desc: "Describe your destination, pace, and interests. In seconds, WanderWith crafts a full day-by-day itinerary with exact timings, hidden gems, and localized insights.",
        bullets: [
            "Smart budget allocation based on travel style",
            "Auto-generated checklists & packing lists",
            "Real-time weather integration & route suggestions",
        ],
        image: "/app_images/AI-Plan_1.jpeg",
        alt: "WanderWith AI trip planner generating itinerary",
        accent: "bg-slate-50 text-slate-600 border-slate-100",
        glow: "from-slate-500/15 via-slate-500/10 to-transparent",
        ctaText: "Explore AI Planner",
        ctaHref: "/ai",
    },
    {
        badge: "Collaborative Travel",
        icon: Users,
        title: "Travel together, plan together in real-time.",
        desc: "No more endless screenshots and chaotic chat threads. WanderWith unites your group chat, interactive voting polls, shared budgets, and itinerary timeline under one roof.",
        bullets: [
            "Synchronized itinerary edits for all members",
            "Instant polls to resolve hotel & dining choices",
            "Fair multi-currency bill splitting with receipts",
        ],
        image: "/app_images/chats.jpeg",
        alt: "WanderWith group chat and collaboration features",
        accent: "bg-slate-50 text-slate-600 border-slate-100",
        glow: "from-slate-500/15 via-slate-500/10 to-transparent",
        ctaText: "See Group Features",
        ctaHref: "/features",
    },
    {
        badge: "Agency & Creators",
        icon: Briefcase,
        title: "Professional suite for travel agencies & leaders.",
        desc: "Build branded trip packages, manage client bookings, broadcast verified public group departures, and deliver a white-glove mobile experience to travelers.",
        bullets: [
            "Publish public discoverable group expeditions",
            "Custom booking links, inclusions & policies",
            "Direct in-app client support & itinerary updates",
        ],
        image: "/app_images/Agency andPublicTrips.jpeg",
        alt: "WanderWith travel agency dashboard and trip packages",
        accent: "bg-slate-50 text-slate-600 border-slate-100",
        glow: "from-slate-500/15 via-slate-500/10 to-transparent",
        ctaText: "Agency Solutions",
        ctaHref: "/use-cases",
    },
];

function ShowcaseItem({ item, index }: { item: (typeof showcases)[0]; index: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    });
    const y = useTransform(scrollYProgress, [0, 1], [40, -40]);
    const isReversed = index % 2 === 1;

    return (
        <div
            ref={ref}
            className={`relative flex flex-col ${
                isReversed ? "lg:flex-row-reverse" : "lg:flex-row"
            } items-center justify-between gap-12 lg:gap-20`}
        >
            {/* Ambient Background Glow */}
            <div
                className={`absolute -inset-10 bg-gradient-to-r ${item.glow} rounded-full blur-[100px] pointer-events-none opacity-70 -z-10`}
            />

            {/* Phone Mockup with Smooth Parallax */}
            <motion.div
                style={{ y }}
                initial={{ opacity: 0, scale: 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ type: "spring", stiffness: 80, damping: 20 }}
                className="flex-shrink-0 group"
            >
                <div className="relative transition-transform duration-500 group-hover:scale-[1.02]">
                    <PhoneMockup className="w-[260px] sm:w-[280px] md:w-[300px] shadow-[0_24px_50px_-12px_rgba(15,23,42,0.18)] rounded-[48px]">
                        <Image
                            src={item.image}
                            alt={item.alt}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 260px, 300px"
                        />
                    </PhoneMockup>
                </div>
            </motion.div>

            {/* Text & Feature Highlights */}
            <motion.div
                initial={{ opacity: 0, x: isReversed ? -24 : 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ type: "spring", stiffness: 90, damping: 20, delay: 0.1 }}
                className="flex-1 text-center lg:text-left max-w-xl"
            >
                <div
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-5 border shadow-sm ${item.accent}`}
                >
                    <item.icon className="w-3.5 h-3.5" />
                    <span>{item.badge}</span>
                </div>

                <h3 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl text-slate-900 tracking-[-0.025em] mb-5 leading-[1.15]">
                    {item.title}
                </h3>

                <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6">
                    {item.desc}
                </p>

                {/* Bullet Points */}
                <div className="space-y-3 mb-8 text-left max-w-md mx-auto lg:mx-0">
                    {item.bullets.map((b) => (
                        <div key={b} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
                            <span className="text-sm sm:text-[15px] font-medium text-slate-700">
                                {b}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Direct Sub-Page Action Link */}
                <Link
                    href={item.ctaHref}
                    className="apple-button inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-700 group/link"
                >
                    <span>{item.ctaText}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover/link:translate-x-1" />
                </Link>
            </motion.div>
        </div>
    );
}

export default function FeatureShowcase() {
    return (
        <section className="relative bg-white py-24 md:py-36 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-28 md:space-y-40">
                {showcases.map((item, i) => (
                    <ShowcaseItem key={item.badge} item={item} index={i} />
                ))}
            </div>
        </section>
    );
}
