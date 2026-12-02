import { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import {
    Newspaper,
    Download,
    Mail,
    Calendar,
    Globe,
    Smartphone,
    Shield,
    Sparkles,
    CheckCircle2,
    Copy,
    Share2,
    Building2,
    FileText,
} from "lucide-react";

export const metadata: Metadata = {
    title: "Press & Media Kit – WanderWith",
    description:
        "Official press resources, brand guidelines, and media kit for WanderWith. Download logos, read company facts, and contact our press team about the AI group trip planner.",
    keywords: [
        "WanderWith press kit",
        "WanderWith media kit",
        "WanderWith brand guidelines",
        "WanderWith news press release",
        "travel tech startup press",
        "WanderWith logos assets",
    ],
    alternates: { canonical: "https://www.wanderwith.online/press" },
    openGraph: {
        title: "Press & Media Kit – WanderWith",
        description: "Official press resources, brand guidelines, and media kit for WanderWith.",
        url: "https://www.wanderwith.online/press",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Press & Media Kit – WanderWith",
        description: "Official press resources, brand guidelines, and media kit for WanderWith.",
    },
};

const quickFacts = [
    { label: "App Name", value: "WanderWith" },
    { label: "Founding Date", value: "April 2026" },
    { label: "Founding Country", value: "India 🇮🇳" },
    { label: "Category", value: "Travel & Local / AI Travel Tech" },
    { label: "Price", value: "100% Free (Zero Ads, No Paywalls)" },
    { label: "Core AI Engine", value: "Spatial Place Clustering & Co-Pilot" },
    { label: "Official Website", value: "www.wanderwith.online" },
    { label: "Press Contact", value: "wanderwithplan@gmail.com" },
];

const brandColors = [
    { label: "Primary Dark", value: "#0F172A", name: "Slate 900", css: "bg-slate-900 text-white" },
    { label: "Secondary Dark", value: "#1E293B", name: "Slate 800", css: "bg-slate-800 text-white" },
    { label: "Neutral Slate", value: "#475569", name: "Slate 600", css: "bg-slate-600 text-white" },
    { label: "Border / Line", value: "#E2E8F0", name: "Slate 200", css: "bg-slate-200 border border-slate-300 text-slate-800" },
    { label: "Surface Light", value: "#F8FAFC", name: "Slate 50", css: "bg-slate-50 border border-slate-200 text-slate-900" },
];

const milestones = [
    {
        date: "April 2026",
        title: "WanderWith Founded & Android Launch",
        detail: "App launched on Google Play Store (com.tejuice.wanderwith) to eliminate group trip planning chaos.",
    },
    {
        date: "May 2026",
        title: "AI Spatial Clustering Engine",
        detail: "Integrated AI itinerary generator that groups nearby attractions geographically to prevent transit fatigue.",
    },
    {
        date: "June 2026",
        title: "Multi-Currency Debt Minimizer",
        detail: "Released automated expense splitting ledger that simplifies group debts into the minimum required transfers.",
    },
    {
        date: "July 2026",
        title: "Travel Agency Hub Rollout",
        detail: "Launched B2B agency portal enabling tour operators to publish verified digital packages for public discovery.",
    },
    {
        date: "August 2026",
        title: "Master Destination Guides & Caching V2",
        detail: "Expanded 20+ destination guides, rich JSON-LD schemas, and enhanced 100% offline data caching.",
    },
];

export default function PressPage() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Organization",
                name: "WanderWith",
                url: "https://www.wanderwith.online",
                email: "wanderwithplan@gmail.com",
                foundingDate: "2026-04",
                description:
                    "WanderWith is an AI-powered collaborative group trip planner available on Android and Web. Features day-by-day itineraries, group voting polls, multi-currency budget splitting, and offline caching.",
                sameAs: [
                    "https://play.google.com/store/apps/details?id=com.tejuice.wanderwith",
                ],
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                    { "@type": "ListItem", position: 2, name: "Press & Media Kit", item: "https://www.wanderwith.online/press" },
                ],
            },
        ],
    };

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <main className="min-h-screen bg-slate-50/50">
                {/* Hero Header */}
                <section className="relative pt-32 pb-20 md:pb-28 bg-white border-b border-slate-200/60 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-slate-900/5 rounded-full blur-[140px] pointer-events-none" />

                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                        <nav aria-label="Breadcrumb" className="mb-6 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
                            <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
                            <span>/</span>
                            <span className="text-slate-900">Press &amp; Media Kit</span>
                        </nav>

                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider mb-6 shadow-xs">
                            <Newspaper className="w-3.5 h-3.5 text-slate-600" />
                            Official Press &amp; Brand Resources
                        </div>

                        <h1 className="font-serif font-extrabold text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-[-0.03em] leading-[1.08] mb-6">
                            Press &amp; Media Kit
                        </h1>

                        <p className="text-slate-600 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-8">
                            Brand guidelines, company facts, product assets, and press contacts for WanderWith — the privacy-first AI group trip planner.
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <a
                                href="mailto:wanderwithplan@gmail.com?subject=Press%20Inquiry%20-%20WanderWith"
                                className="apple-button inline-flex items-center gap-2 bg-slate-900 text-white px-7 py-3.5 rounded-full text-sm font-semibold hover:bg-slate-800 shadow-md active:scale-95 transition-all"
                            >
                                <Mail className="w-4 h-4 text-slate-400" />
                                <span>Contact Press Team</span>
                            </a>
                            <a
                                href="#quick-facts"
                                className="apple-button inline-flex items-center gap-2 bg-white border border-slate-200/80 text-slate-700 px-6 py-3.5 rounded-full text-sm font-semibold hover:bg-slate-50 shadow-xs active:scale-95 transition-all"
                            >
                                <span>View Quick Facts</span>
                            </a>
                        </div>
                    </div>
                </section>

                {/* About & Quick Facts Grid */}
                <section id="quick-facts" className="py-20 md:py-28 scroll-mt-24">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                            {/* Company Summary */}
                            <div className="lg:col-span-7 space-y-6">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">
                                    Company Overview
                                </span>
                                <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
                                    Reinventing How Groups Plan Vacations Together
                                </h2>
                                <div className="space-y-4 text-slate-600 text-base leading-relaxed">
                                    <p>
                                        Founded in <strong>April 2026</strong> in India, <strong>WanderWith</strong> is a free, privacy-first mobile application and web platform designed to eliminate the chaos of group travel.
                                    </p>
                                    <p>
                                        Unlike traditional travel planning tools designed for solo travelers, WanderWith integrates AI itinerary generation, real-time group chat, interactive voting polls, multi-currency budget tracking, and shared photo vaults into one seamless, ad-free mobile experience.
                                    </p>
                                    <p>
                                        WanderWith is accessible on the web at <code>www.wanderwith.online</code> and via the official mobile application. It maintains a strict Zero-Ad &amp; No-Tracking policy, ensuring user travel data remains private by default.
                                    </p>
                                </div>

                                <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-3">
                                    <h3 className="font-serif font-bold text-lg text-slate-900">Boilerplate for Press Releases</h3>
                                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed italic bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        &ldquo;WanderWith is an AI-powered group trip planner founded in April 2026. Available on Android and Web, WanderWith helps friends collaboratively build day-by-day itineraries, vote on activities, split budgets, and save booking memories in an ad-free, privacy-first mobile environment. Learn more at www.wanderwith.online.&rdquo;
                                    </p>
                                </div>
                            </div>

                            {/* Quick Facts Sidebar */}
                            <div className="lg:col-span-5 p-8 rounded-3xl bg-white border border-slate-200/80 shadow-sm">
                                <h2 className="font-serif font-extrabold text-2xl text-slate-900 tracking-tight mb-6">
                                    Quick Facts
                                </h2>
                                <div className="space-y-3">
                                    {quickFacts.map((fact) => (
                                        <div key={fact.label} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs sm:text-sm">
                                            <span className="font-bold text-slate-900">{fact.label}</span>
                                            <span className="text-slate-600 font-medium text-right">{fact.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Brand Guidelines & Color Palette */}
                <section className="py-20 md:py-28 bg-white border-y border-slate-200/60">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-3">
                                Brand Guidelines &amp; Color Palette
                            </h2>
                            <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
                                WanderWith adheres to a clean, restrained, monochromatic Apple design system.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
                            {brandColors.map((color) => (
                                <div key={color.label} className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 text-center shadow-xs">
                                    <div className={`w-full h-16 rounded-2xl mb-3 shadow-xs ${color.css}`} />
                                    <p className="font-bold text-slate-900 text-xs sm:text-sm mb-0.5">{color.label}</p>
                                    <p className="text-[11px] text-slate-500 font-semibold">{color.name}</p>
                                    <p className="text-[11px] text-slate-400 font-mono mt-1">{color.value}</p>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80">
                                <h3 className="font-serif font-bold text-lg text-slate-900 mb-2">Display Typography</h3>
                                <p className="text-slate-600 text-sm mb-3">Primary serif font used for titles and editorial headers.</p>
                                <p className="font-serif font-extrabold text-xl text-slate-900">Playfair Display / Serif</p>
                            </div>
                            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80">
                                <h3 className="font-serif font-bold text-lg text-slate-900 mb-2">Body Typography</h3>
                                <p className="text-slate-600 text-sm mb-3">Primary sans-serif font used for UI, buttons, and text.</p>
                                <p className="font-sans font-semibold text-xl text-slate-900">Inter / System Sans-Serif</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Verified Timeline */}
                <section className="py-20 md:py-28">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-3">
                                Verified Milestones
                            </h2>
                            <p className="text-slate-600 text-sm sm:text-base">
                                Chronological evolution of the WanderWith platform.
                            </p>
                        </div>

                        <div className="relative border-l-2 border-slate-200 ml-4 sm:ml-8 space-y-8 pl-6 sm:pl-8">
                            {milestones.map((m) => (
                                <div key={m.title} className="relative">
                                    <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full bg-slate-900 ring-4 ring-white shadow-xs" />
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                                        {m.date}
                                    </span>
                                    <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                                        {m.title}
                                    </h3>
                                    <p className="text-slate-600 text-sm leading-relaxed">
                                        {m.detail}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Press Inquiries CTA */}
                <section className="py-20 md:py-28 bg-white border-t border-slate-200/60">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="p-8 sm:p-12 rounded-3xl bg-slate-900 text-white shadow-xl text-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />
                            <h2 className="font-serif font-extrabold text-2xl sm:text-3xl text-white tracking-tight mb-3">
                                Media &amp; Interview Inquiries
                            </h2>
                            <p className="text-slate-300 text-sm sm:text-base mb-8 max-w-md mx-auto leading-relaxed">
                                Journalists, travel writers, and tech reviewers can reach our media team directly for interviews, high-res assets, or product demos.
                            </p>
                            <a
                                href="mailto:wanderwithplan@gmail.com?subject=Press%20Inquiry%20-%20WanderWith"
                                className="apple-button inline-flex items-center gap-2 bg-white text-slate-900 px-7 py-3.5 rounded-full text-sm font-bold shadow-md hover:bg-slate-100 transition-all active:scale-95"
                            >
                                <Mail className="w-4 h-4 text-slate-900" />
                                <span>wanderwithplan@gmail.com</span>
                            </a>
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
