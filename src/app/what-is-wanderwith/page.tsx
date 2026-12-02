import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Footer from "@/components/Footer";
import {
    Sparkles,
    Users,
    MessageSquare,
    Wallet,
    Vote,
    Camera,
    Building2,
    Lock,
    WifiOff,
    CheckCircle2,
    XCircle,
    ArrowRight,
    HelpCircle,
    Globe,
    Calendar,
    Check,
    Shield,
} from "lucide-react";

export const metadata: Metadata = {
    title: "What Is WanderWith? - Free AI Group Trip Planner & Expense App",
    description:
        "Learn what WanderWith is and how it works. Founded in April 2026, WanderWith is a free, privacy-first AI trip planner combining multi-day itineraries, group voting, expense splitting, and offline access.",
    keywords: [
        "what is WanderWith",
        "WanderWith app explained",
        "free AI trip planner for groups",
        "best group travel planning app",
        "how WanderWith works",
        "WanderWith vs Wanderlog",
        "collaborative itinerary maker",
        "offline travel app India",
    ],
    alternates: { canonical: "https://www.wanderwith.online/what-is-wanderwith" },
    openGraph: {
        title: "What Is WanderWith? - Free AI Group Trip Planner & Expense App",
        description: "Learn what WanderWith is and how it works. Free AI itineraries, group chat, voting polls, expense splitting, and offline access.",
        url: "https://www.wanderwith.online/what-is-wanderwith",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "What Is WanderWith? - Free AI Group Trip Planner & Expense App",
        description: "Learn what WanderWith is and how it works. Free AI itineraries, group chat, voting polls, expense splitting, and offline access.",
    },
};

const comparisonData = [
    { feature: "AI Itinerary Generation", wanderwith: true, wanderlog: false, tripit: false, googleTravel: false },
    { feature: "Real-Time Group Collaboration", wanderwith: true, wanderlog: "Limited", tripit: false, googleTravel: false },
    { feature: "Democratic Voting Polls", wanderwith: true, wanderlog: false, tripit: false, googleTravel: false },
    { feature: "Expense Splitting & Debt Minimizer", wanderwith: true, wanderlog: false, tripit: false, googleTravel: false },
    { feature: "In-Trip Group Chat", wanderwith: true, wanderlog: false, tripit: false, googleTravel: false },
    { feature: "Shared Photo Vault", wanderwith: true, wanderlog: false, tripit: false, googleTravel: false },
    { feature: "B2B Travel Agency Hub", wanderwith: true, wanderlog: false, tripit: false, googleTravel: false },
    { feature: "100% Offline Access", wanderwith: true, wanderlog: true, tripit: true, googleTravel: false },
    { feature: "100% Free (Zero Ads)", wanderwith: true, wanderlog: false, tripit: false, googleTravel: true },
    { feature: "Privacy-First (No Data Selling)", wanderwith: true, wanderlog: false, tripit: false, googleTravel: false },
];

const faqs = [
    {
        q: "What is WanderWith in plain terms?",
        a: "WanderWith is a free, privacy-first AI trip planner and group collaboration app founded in April 2026. It brings multi-day itinerary generation, group voting polls, real-time chat, expense splitting, and offline itinerary storage into one unified mobile platform.",
    },
    {
        q: "Is WanderWith a mobile app or a website?",
        a: "WanderWith is available as a native Android application on the Google Play Store and as a full web platform at www.wanderwith.online. All your trips sync instantly across both mobile and web.",
    },
    {
        q: "Is WanderWith 100% free to use?",
        a: "Yes. WanderWith is completely free. There are zero third-party ads, no paywalled feature limits, no subscription tiers, and no hidden charges for AI itinerary generation or group planning.",
    },
    {
        q: "How does WanderWith differ from Wanderlog or Splitwise?",
        a: "Instead of forcing you to use separate apps (e.g. Wanderlog for itineraries, Splitwise for expenses, and WhatsApp for chat), WanderWith combines AI itinerary creation, real-time group chat, expense splitting, democratic polls, and photo vaults into one ad-free mobile app.",
    },
    {
        q: "How does the AI itinerary generator work?",
        a: "WanderWith's AI evaluates your destination, trip duration, travel style (e.g. Foodie, Adventure, Culture), budget tier, and group pace. It uses spatial clustering to group nearby attractions, calculates realistic transit time buffers, and suggests top-rated local spots.",
    },
    {
        q: "Does WanderWith work offline without an internet connection?",
        a: "Yes! WanderWith automatically caches your active trip itineraries, day schedules, checklist items, accommodation vouchers, and emergency contacts locally on your phone so you can travel without cell service.",
    },
    {
        q: "Can travel agencies and tour operators use WanderWith?",
        a: "Yes. WanderWith includes a dedicated Agency Hub where travel agencies can build branded travel packages, manage client departure rosters, broadcast updates, and publish public itineraries for discovery.",
    },
];

export default function WhatIsWanderWith() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "SoftwareApplication",
                name: "WanderWith",
                applicationCategory: "TravelApplication",
                operatingSystem: "Android",
                description:
                    "WanderWith is a free AI-powered group trip planner that helps travelers collaboratively create itineraries, vote on activities, manage budgets, and organize trips with friends.",
                url: "https://www.wanderwith.online",
                offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
            {
                "@type": "FAQPage",
                mainEntity: faqs.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                    { "@type": "ListItem", position: 2, name: "What Is WanderWith?", item: "https://www.wanderwith.online/what-is-wanderwith" },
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
                            <span className="text-slate-900">What Is WanderWith?</span>
                        </nav>

                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider mb-6 shadow-xs">
                            <Sparkles className="w-3.5 h-3.5 text-slate-600" />
                            Official Platform Overview
                        </div>

                        <h1 className="font-serif font-extrabold text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-[-0.03em] leading-[1.08] mb-6">
                            What Is WanderWith?
                        </h1>

                        <p className="text-slate-600 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-8">
                            WanderWith is a <strong>free, privacy-first AI trip planner and group collaboration platform</strong> founded in April 2026. It combines multi-day itineraries, group polls, expense splitting, and offline access in one ad-free app.
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <a
                                href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="apple-button inline-flex items-center gap-2.5 bg-slate-900 text-white px-7 py-3.5 rounded-full text-sm font-semibold hover:bg-slate-800 shadow-md active:scale-95 transition-all"
                            >
                                <Sparkles className="w-4 h-4 text-slate-400" />
                                <span>Get WanderWith Free</span>
                            </a>
                            <Link
                                href="/features"
                                className="apple-button inline-flex items-center gap-2 bg-white border border-slate-200/80 text-slate-700 px-6 py-3.5 rounded-full text-sm font-semibold hover:bg-slate-50 shadow-xs active:scale-95 transition-all"
                            >
                                <span>Explore All Features</span>
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Core Definition Summary */}
                <section className="py-20 md:py-28">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="p-8 sm:p-10 md:p-12 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                                Executive Summary
                            </span>
                            <h2 className="font-serif font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight mb-4">
                                The All-in-One Travel Companion for Friends &amp; Groups
                            </h2>
                            <p className="text-slate-600 text-base leading-relaxed mb-4">
                                Planning a group vacation typically involves 5 separate apps: WhatsApp for chaotic chats, Google Sheets for schedules, Splitwise for money, Google Drive for photos, and TripAdvisor for recommendations. By day two, nobody knows which spreadsheet is updated and settling bills becomes awkward.
                            </p>
                            <p className="text-slate-600 text-base leading-relaxed mb-8">
                                <strong>WanderWith eliminates this chaos.</strong> It brings artificial intelligence, real-time group collaboration, interactive voting polls, multi-currency budget tracking, shared photo vaults, and offline itinerary caching into a single, ad-free mobile companion.
                            </p>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-100">
                                {[
                                    { label: "Price", value: "100% Free" },
                                    { label: "Ad Tracking", value: "Zero Ads" },
                                    { label: "Founding Date", value: "April 2026" },
                                    { label: "Platform", value: "Android App" },
                                ].map((stat) => (
                                    <div key={stat.label} className="text-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
                                        <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                                        <p className="text-xs font-medium text-slate-500 mt-1">{stat.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Core Pillars */}
                <section className="py-20 md:py-28 bg-white border-y border-slate-200/60">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-4">
                                What Makes WanderWith Unique
                            </h2>
                            <p className="text-slate-600 text-base max-w-xl mx-auto">
                                Designed specifically for group dynamics, travel utility, and user privacy.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[
                                {
                                    icon: Sparkles,
                                    title: "AI Trip Planning",
                                    desc: "Generates spatial day-by-day itineraries based on your destination, travel dates, budget, and group pace.",
                                },
                                {
                                    icon: Users,
                                    title: "Group Collaboration",
                                    desc: "Invite friends via a single link. Every member can add stops, edit schedules, and co-plan seamlessly.",
                                },
                                {
                                    icon: Vote,
                                    title: "Democratic Polls",
                                    desc: "Launch quick group voting polls for hotel choices, restaurants, or dates to eliminate endless chat arguments.",
                                },
                                {
                                    icon: Wallet,
                                    title: "Budget Splitting",
                                    desc: "Log shared expenses in any currency and let WanderWith calculate net balances with minimal bank transfers.",
                                },
                                {
                                    icon: MessageSquare,
                                    title: "In-Trip Group Chat",
                                    desc: "Real-time trip chat with pinned announcements and media attachments right inside the itinerary.",
                                },
                                {
                                    icon: Camera,
                                    title: "Shared Photo Vault",
                                    desc: "Centralized trip gallery where all group members upload high-res photos and vacation memories.",
                                },
                                {
                                    icon: WifiOff,
                                    title: "100% Offline Access",
                                    desc: "Automatic local caching ensures full access to itineraries, maps, and contacts even without cellular data.",
                                },
                                {
                                    icon: Building2,
                                    title: "Agency Hub",
                                    desc: "Dedicated dashboard for travel agencies to publish digital packages and broadcast updates to clients.",
                                },
                            ].map((f) => {
                                const Icon = f.icon;
                                return (
                                    <div
                                        key={f.title}
                                        className="p-6 rounded-3xl bg-slate-50/70 border border-slate-200/80 hover:bg-white hover:shadow-xs transition-all duration-300 flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-xs mb-4">
                                                <Icon className="w-5 h-5 text-slate-300" />
                                            </div>
                                            <h3 className="font-serif font-bold text-lg text-slate-900 mb-2">{f.title}</h3>
                                            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{f.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Direct Comparison Table */}
                <section className="py-20 md:py-28">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-3">
                                WanderWith vs Other Travel Apps
                            </h2>
                            <p className="text-slate-600 text-sm sm:text-base">
                                How WanderWith compares to Wanderlog, TripIt, and Google Travel.
                            </p>
                        </div>

                        <div className="overflow-x-auto rounded-3xl border border-slate-200/80 shadow-xs bg-white">
                            <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                <thead>
                                    <tr className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[11px]">
                                        <th className="py-4 px-5">Platform Feature</th>
                                        <th className="py-4 px-4 text-center bg-slate-800">WanderWith</th>
                                        <th className="py-4 px-4 text-center">Wanderlog</th>
                                        <th className="py-4 px-4 text-center">TripIt</th>
                                        <th className="py-4 px-4 text-center">Google Travel</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-slate-700">
                                    {comparisonData.map((row, i) => (
                                        <tr key={row.feature} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                                            <td className="py-3.5 px-5 font-semibold text-slate-900">{row.feature}</td>
                                            <td className="py-3.5 px-4 text-center bg-slate-50 font-bold">
                                                {row.wanderwith === true ? (
                                                    <Check className="w-4 h-4 text-slate-900 mx-auto stroke-[3]" />
                                                ) : (
                                                    row.wanderwith
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-center text-slate-500">
                                                {row.wanderlog === true ? <Check className="w-4 h-4 text-slate-600 mx-auto" /> : row.wanderlog === false ? <XCircle className="w-4 h-4 text-slate-300 mx-auto" /> : row.wanderlog}
                                            </td>
                                            <td className="py-3.5 px-4 text-center text-slate-500">
                                                {row.tripit === true ? <Check className="w-4 h-4 text-slate-600 mx-auto" /> : row.tripit === false ? <XCircle className="w-4 h-4 text-slate-300 mx-auto" /> : row.tripit}
                                            </td>
                                            <td className="py-3.5 px-4 text-center text-slate-500">
                                                {row.googleTravel === true ? <Check className="w-4 h-4 text-slate-600 mx-auto" /> : row.googleTravel === false ? <XCircle className="w-4 h-4 text-slate-300 mx-auto" /> : row.googleTravel}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* Detailed FAQ */}
                <section className="py-20 md:py-28 bg-white border-t border-slate-200/60">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-3">
                                Frequently Asked Questions
                            </h2>
                            <p className="text-slate-600 text-sm sm:text-base">
                                Everything you need to know about WanderWith.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {faqs.map((faq) => (
                                <div key={faq.q} className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80">
                                    <h3 className="font-serif font-bold text-slate-900 text-base mb-2">{faq.q}</h3>
                                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{faq.a}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Final Call to Action */}
                <section className="py-20 md:py-28 text-center bg-slate-900 text-white relative overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-white/5 rounded-full blur-[120px] pointer-events-none" />
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-white tracking-tight mb-4">
                            Ready to plan your next trip with WanderWith?
                        </h2>
                        <p className="text-slate-300 text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
                            Start creating day-by-day itineraries, inviting friends, and splitting costs 100% free with zero ads.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <a
                                href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="apple-button inline-flex items-center justify-center gap-2.5 bg-white text-slate-900 px-8 py-4 rounded-full text-base font-bold hover:bg-slate-100 shadow-xl active:scale-95 transition-all"
                            >
                                <Sparkles className="w-5 h-5 text-slate-900" />
                                <span>Get WanderWith Free</span>
                            </a>
                            <Link
                                href="/use-cases"
                                className="apple-button inline-flex items-center justify-center gap-2 bg-slate-800 text-white border border-slate-700 px-8 py-4 rounded-full text-base font-semibold hover:bg-slate-700 shadow-sm active:scale-95 transition-all"
                            >
                                <span>View Use Cases</span>
                            </Link>
                        </div>
                    </div>
                </section>

                <Footer />
            </main>
        </>
    );
}
