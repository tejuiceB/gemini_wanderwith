import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Footer from "@/components/Footer";
import {
    Sparkles,
    Bot,
    Compass,
    ShieldCheck,
    Cpu,
    Calendar,
    Users,
    MessageSquare,
    Calculator,
    CheckCircle2,
    ArrowRight,
    Globe,
    Zap,
} from "lucide-react";

export const metadata: Metadata = {
    title: "WanderWith AI - AI Trip Planner & Travel Co-Pilot Architecture",
    description:
        "Learn how WanderWith's AI travel engine generates personalized itineraries, calculates optimal travel routes, and organizes group trips effortlessly.",
    keywords: [
        "WanderWith AI",
        "AI trip planner",
        "AI travel assistant",
        "AI itinerary generator",
        "how WanderWith AI works",
        "social travel AI",
    ],
    alternates: { canonical: "https://www.wanderwith.online/ai" },
    openGraph: {
        title: "WanderWith AI - Next-Gen Travel Planning Engine",
        description: "Personalized day-by-day itineraries, group collaboration, and budget intelligence powered by AI.",
        url: "https://www.wanderwith.online/ai",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "WanderWith AI - Next-Gen Travel Planning Engine",
        description: "Personalized day-by-day itineraries, group collaboration, and budget intelligence powered by AI.",
    },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebPage",
            name: "WanderWith AI - AI Trip Planner & Travel Co-Pilot",
            description: "Learn how WanderWith's AI travel engine generates personalized itineraries, calculates optimal travel routes, and organizes group trips effortlessly.",
            url: "https://www.wanderwith.online/ai",
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                { "@type": "ListItem", position: 2, name: "AI Architecture", item: "https://www.wanderwith.online/ai" },
            ],
        },
    ],
};

const aiCapabilities = [
    {
        title: "Dynamic Itinerary Generation",
        desc: "Analyzes destination geography, travel seasonality, pace, and group budget tier to construct realistic day-by-day timelines with exact timings and optimal transit paths.",
        icon: Calendar,
        gradient: "from-slate-500 to-slate-500",
    },
    {
        title: "In-Trip Conversational Co-Pilot",
        desc: "Ask the AI Guide for nearby vegetarian restaurants, emergency contacts, local transit advice, or hidden viewpoints right inside your trip chat.",
        icon: Bot,
        gradient: "from-slate-500 to-slate-500",
    },
    {
        title: "Intelligent Budget Allocation",
        desc: "Breaks down overall trip budgets across stays, food, activities, and transit, estimating real-world costs per person and preventing unexpected expenses.",
        icon: Calculator,
        gradient: "from-slate-500 to-slate-500",
    },
    {
        title: "Local Knowledge & Cultural Insights",
        desc: "Provides instant tips on local dress codes, tipping etiquette, opening hours, peak crowd times, and safety recommendations for every stop.",
        icon: Globe,
        gradient: "from-slate-500 to-slate-500",
    },
];

export default function AIPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <main className="min-h-screen bg-slate-50/50">
                {/* Hero Banner */}
                <section className="relative pt-32 pb-20 md:pb-28 bg-white border-b border-slate-200/60 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-slate-500/10 via-slate-500/8 to-slate-500/8 rounded-full blur-[140px] pointer-events-none" />

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <Link href="/" className="hover:text-slate-600 transition-colors">Home</Link>
                            <span>/</span>
                            <span className="text-slate-900">AI Architecture</span>
                        </nav>

                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider mb-6 shadow-sm">
                            <Cpu className="w-3.5 h-3.5" />
                            Next-Gen Travel AI
                        </div>

                        <h1 className="font-serif font-semibold text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-[-0.03em] leading-[1.08] max-w-4xl mb-6">
                            Intelligent trip planning with your personal AI Co-Pilot.
                        </h1>

                        <p className="text-slate-600 text-base sm:text-lg md:text-xl max-w-2xl leading-relaxed mb-10">
                            WanderWith leverages machine intelligence to eliminate hours of fragmented browser research and manual itinerary building.
                        </p>

                        <div className="flex flex-wrap items-center gap-4">
                            <a
                                href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="apple-button inline-flex items-center gap-2.5 bg-slate-900 text-white px-7 py-3.5 rounded-full text-sm font-semibold hover:bg-slate-800 shadow-md active:scale-95 transition-all"
                            >
                                <Image
                                    src="/assets/icons8-google-play-store-100.png"
                                    alt="Google Play"
                                    width={18}
                                    height={18}
                                />
                                <span>Try AI Planner Free</span>
                            </a>
                            <Link
                                href="/features"
                                className="apple-button inline-flex items-center gap-2 bg-white border border-slate-200/80 text-slate-700 px-6 py-3.5 rounded-full text-sm font-semibold hover:bg-slate-50 hover:text-slate-900 shadow-sm active:scale-95 transition-all"
                            >
                                <span>Explore All Features</span>
                                <ArrowRight className="w-4 h-4 text-slate-400" />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Key Facts Summary Cards */}
                <section className="py-16 bg-white border-b border-slate-200/60">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
                            {[
                                { label: "App Category", value: "AI Social Travel Planning" },
                                { label: "Pricing", value: "100% Free - No Ads" },
                                { label: "Founded", value: "April 2026" },
                                { label: "Availability", value: "Android & Web" },
                            ].map((fact) => (
                                <div key={fact.label} className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                        {fact.label}
                                    </p>
                                    <p className="text-sm sm:text-base font-bold text-slate-900">
                                        {fact.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* AI Capabilities Grid */}
                <section className="py-20 md:py-32">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="font-serif font-semibold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-4">
                                How machine intelligence elevates every journey.
                            </h2>
                            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto">
                                WanderWith combines generative models with geo-spatial routing and crowdsourced travel insights.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                            {aiCapabilities.map((cap) => {
                                const Icon = cap.icon;
                                return (
                                    <div
                                        key={cap.title}
                                        className="p-8 rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-sm hover:shadow-[0_20px_48px_-12px_rgba(15,23,42,0.08)] hover:-translate-y-1 transition-all duration-300"
                                    >
                                        <div
                                            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cap.gradient} flex items-center justify-center text-white shadow-md mb-6`}
                                        >
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <h3 className="font-serif font-bold text-xl text-slate-900 tracking-tight mb-3">
                                            {cap.title}
                                        </h3>
                                        <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed">
                                            {cap.desc}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Privacy Guarantee */}
                <section className="py-16 bg-white border-y border-slate-200/60">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Privacy-Protected AI
                        </div>
                        <h2 className="font-serif font-semibold text-2xl sm:text-3xl text-slate-900 tracking-tight mb-3">
                            Your personal conversations and trips are never used to train public models.
                        </h2>
                        <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
                            All itinerary requests are processed ephemerally. Your data remains private to you and the members you invite to your trip.
                        </p>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
