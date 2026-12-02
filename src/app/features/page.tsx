import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import {
    Sparkles,
    Users,
    MessageSquare,
    Calculator,
    Link2,
    BarChart3,
    Image as ImageIcon,
    Building2,
    ShieldCheck,
    WifiOff,
    Check,
    ArrowRight,
    Compass,
    Smartphone,
    Globe,
    Lock,
    Zap,
} from "lucide-react";

export const metadata: Metadata = {
    title: "WanderWith Features - AI Itineraries, Group Planning, Chat, Budget Tracker & More",
    description:
        "Explore every WanderWith feature: AI-powered itinerary generation, real-time group collaboration, built-in chat, budget tracking & expense splitting, polls, shared photo gallery, travel agency dashboard, and offline access. Free on Android.",
    keywords: [
        "WanderWith features",
        "AI trip planner features",
        "group travel app features",
        "travel budget tracker",
        "trip chat app",
        "collaborative itinerary",
        "travel polls",
        "shared trip photos",
        "travel agency dashboard",
        "offline travel app",
    ],
    alternates: { canonical: "https://www.wanderwith.online/features" },
    openGraph: {
        title: "WanderWith Features - Everything You Need for Group Travel",
        description:
            "AI itineraries, group planning, chat, budget splitting, polls, shared gallery, agency tools & more - all free.",
        url: "https://www.wanderwith.online/features",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "WanderWith Features - Everything You Need for Group Travel",
        description: "AI itineraries, group planning, chat, budget splitting, polls, shared gallery, agency tools & more - all free.",
    },
};

const features = [
    {
        title: "AI-Powered Itinerary Generation",
        tagline: "Tailored schedules in seconds.",
        desc: "Enter your destination, dates, budget tier, and travel vibe. WanderWith's AI crafts a balanced, day-by-day itinerary with exact timings, local dining spots, hidden gems, and transit routes.",
        icon: Sparkles,
        color: "text-slate-600",
        bg: "bg-slate-50",
        gradient: "from-slate-500 to-slate-500",
        details: [
            "Generates full day-by-day itineraries from simple travel preferences",
            "Calculates realistic transit times, rest breaks, and opening hours",
            "Recommends top-rated local cafes, scenic viewpoints, and cultural spots",
            "100% editable: swap, delete, or rearrange activities effortlessly",
            "Works across 10,000+ destinations worldwide",
        ],
    },
    {
        title: "Real-Time Group Collaboration",
        tagline: "Plan together with zero confusion.",
        desc: "Invite friends via link or QR code. Everyone views the live itinerary, proposes places, and stays in sync across devices with instant cloud updates.",
        icon: Users,
        color: "text-slate-600",
        bg: "bg-slate-50",
        gradient: "from-slate-500 to-slate-500",
        details: [
            "Instant 1-tap invite link for unlimited travelers",
            "Real-time sync across devices without manual refreshes",
            "Collaborative place suggestions with personal notes",
            "Granular organizer and member permission controls",
            "Optimized for friends, families, college trips, and retreats",
        ],
    },
    {
        title: "In-Trip Group Chat & Media",
        tagline: "Dedicated chat attached to your itinerary.",
        desc: "Keep all trip discussions organized in one place. Share booking confirmations, discuss dinner plans with direct itinerary references, and mention friends.",
        icon: MessageSquare,
        color: "text-slate-600",
        bg: "bg-slate-50",
        gradient: "from-slate-500 to-slate-500",
        details: [
            "Trip-exclusive messaging feed: no clutter from unrelated chats",
            "Send photos, voice notes, links, and pin crucial announcements",
            "@mentions and quick emoji reactions for swift consensus",
            "Searchable message history that stays with the trip forever",
        ],
    },
    {
        title: "Budget Tracking & Split Expenses",
        tagline: "Effortless, dispute-free group balances.",
        desc: "Log meals, fuel, and bookings in real-time. WanderWith automatically calculates who paid, splits costs fairly, and suggests minimal settlement transfers.",
        icon: Calculator,
        color: "text-slate-600",
        bg: "bg-slate-50",
        gradient: "from-slate-500 to-slate-500",
        details: [
            "Log expenses with categorized tags and payer breakdown",
            "Automatic debt simplification (who owes whom the least transactions)",
            "Visual budget gauge comparing estimated vs. actual spending",
            "Multi-currency support for international travel",
        ],
    },
    {
        title: "Interactive Polls & Voting",
        tagline: "Reach quick consensus without endless debates.",
        desc: "Can't decide between two hotels or dinner spots? Launch a quick poll with custom options and deadlines to make democratic group decisions instantly.",
        icon: BarChart3,
        color: "text-slate-600",
        bg: "bg-slate-50",
        gradient: "from-slate-500 to-slate-500",
        details: [
            "Create single or multi-choice polls in seconds",
            "Live real-time vote tallies with member visibility",
            "Set optional countdown deadlines to enforce decisions",
            "Eliminate 50-message debates in external messaging apps",
        ],
    },
    {
        title: "Shared High-Res Photo Gallery",
        tagline: "Every memory in one collaborative vault.",
        desc: "Collect everyone's vacation photos in a centralized trip album. Download full-resolution originals anytime without degrading compression.",
        icon: ImageIcon,
        color: "text-slate-600",
        bg: "bg-slate-50",
        gradient: "from-slate-500 to-slate-500",
        details: [
            "Unified group album where all members can upload memories",
            "Organized chronologically by trip day and location",
            "Preserves original resolution without aggressive compression",
            "Single-click bulk download for offline backup",
        ],
    },
    {
        title: "Travel Agency Dashboard",
        tagline: "Professional tooling for tour operators.",
        desc: "Travel agencies can publish public trips, manage group departures, broadcast itineraries, and deliver premium client experiences.",
        icon: Building2,
        color: "text-slate-600",
        bg: "bg-slate-50",
        gradient: "from-slate-600 to-slate-600",
        details: [
            "Curate branded tour packages with day-by-day itineraries",
            "Public trip directory for travelers to discover upcoming tours",
            "Client itinerary links with professional agency branding",
            "Direct member communication hub for tour coordinators",
        ],
    },
    {
        title: "Offline Sync & Local Caching",
        tagline: "Access plans anywhere, even with zero network.",
        desc: "WanderWith automatically saves your itineraries, tickets, and place notes locally. Review plans on flights, remote mountain trails, or underground metros.",
        icon: WifiOff,
        color: "text-slate-600",
        bg: "bg-slate-50",
        gradient: "from-slate-500 to-slate-500",
        details: [
            "Automatic local device caching for 100% offline access",
            "View saved maps, itinerary timelines, and emergency contacts",
            "Edits queue locally and sync automatically upon reconnection",
            "Zero cellular data strain while traveling abroad",
        ],
    },
    {
        title: "Privacy-First Architecture",
        tagline: "Your travel data is strictly yours.",
        desc: "Zero tracking ads, zero location data broking, and zero paywalls. Trips are private by default, and you have complete control over data deletion.",
        icon: ShieldCheck,
        color: "text-slate-800",
        bg: "bg-slate-100",
        gradient: "from-slate-700 to-slate-900",
        details: [
            "Strict zero-advertisement policy: no commercial trackers",
            "Private by default: only invited members see your itinerary",
            "Full account deletion with instant, irreversible database purge",
            "Founded in April 2026 with privacy as a founding principle",
        ],
    },
];

// Comparison based on publicly documented features & pricing as of 2026.
// A cell is `true` (included), `false` (not available), or a string (partial/limited, with a short qualifier).
type CompareCell = boolean | string;

const compareApps = ["WanderWith", "TripIt", "Wanderlog", "Polarsteps"];

const comparisonData: { feature: string; note: string; cells: CompareCell[] }[] = [
    { feature: "AI Itinerary Generator", note: "Auto-builds day-by-day plans", cells: [true, false, true, "Basic"] },
    { feature: "Real-Time Group Collaboration", note: "Plan together, live", cells: [true, "Share only", true, false] },
    { feature: "Dedicated In-Trip Chat", note: "Messaging, media & pins in-app", cells: [true, false, "Comments", false] },
    { feature: "Polls & Group Voting", note: "Decide together, democratically", cells: [true, false, false, false] },
    { feature: "Budget Split & Expenses", note: "Fair splitting & live balances", cells: [true, false, "Pro", false] },
    { feature: "Shared Photo Gallery", note: "Group memories in one vault", cells: [true, false, "Limited", true] },
    { feature: "Travel Agency Tools", note: "Packages & client dashboard", cells: [true, false, false, false] },
    { feature: "Offline Access", note: "Your trip without signal", cells: [true, true, "Pro", true] },
    { feature: "Fully Free — No Paywall", note: "Every feature at zero cost", cells: [true, false, false, false] },
];

const comparisonMeta: { label: string; values: string[] }[] = [
    { label: "Best for", values: ["Group trip planning", "Organizing bookings", "Detailed itineraries", "Tracking & journaling"] },
    { label: "Pricing", values: ["100% Free", "Free + $49/yr Pro", "Free + Pro tier", "Free + Plus tier"] },
];

const featuresJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebPage",
            name: "WanderWith Features - AI Itineraries, Group Planning, Chat, Budget Tracker & More",
            description: "Explore every WanderWith feature: AI-powered itinerary generation, real-time group collaboration, built-in chat, budget tracking, polls, shared photo gallery, and offline access.",
            url: "https://www.wanderwith.online/features",
        },
        {
            "@type": "SoftwareApplication",
            name: "WanderWith",
            applicationCategory: "TravelApplication",
            operatingSystem: "Android",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            featureList: features.map((f) => f.title),
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                { "@type": "ListItem", position: 2, name: "Features", item: "https://www.wanderwith.online/features" },
            ],
        },
    ],
};

export default function FeaturesPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(featuresJsonLd) }}
            />
            <main className="min-h-screen bg-slate-50/50">
                {/* Hero Header */}
                <section className="relative pt-32 pb-20 md:pb-28 bg-white border-b border-slate-200/60 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-slate-500/10 via-slate-500/8 to-slate-500/8 rounded-full blur-[140px] pointer-events-none" />

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        {/* Breadcrumbs */}
                        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <Link href="/" className="hover:text-slate-600 transition-colors">Home</Link>
                            <span>/</span>
                            <span className="text-slate-900">Features</span>
                        </nav>

                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider mb-6 shadow-sm">
                            <Compass className="w-3.5 h-3.5" />
                            Comprehensive Suite
                        </div>

                        <h1 className="font-serif font-semibold text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-[-0.03em] leading-[1.08] max-w-4xl mb-6">
                            Everything your group needs to plan, travel, and remember.
                        </h1>

                        <p className="text-slate-600 text-base sm:text-lg md:text-xl max-w-2xl leading-relaxed mb-10">
                            From intelligent AI itineraries and live group chats to split budgets, voting polls, and shared galleries. All in one ad-free companion.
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
                                <span>Get WanderWith for Free</span>
                            </a>
                            <a
                                href="#comparison"
                                className="apple-button inline-flex items-center gap-2 bg-white border border-slate-200/80 text-slate-700 px-6 py-3.5 rounded-full text-sm font-semibold hover:bg-slate-50 hover:text-slate-900 shadow-sm active:scale-95 transition-all"
                            >
                                <span>Compare with Alternatives</span>
                                <ArrowRight className="w-4 h-4 text-slate-400" />
                            </a>
                        </div>
                    </div>
                </section>

                {/* Features Bento Grid */}
                <section className="py-20 md:py-32">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="font-serif font-semibold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-4">
                                Engineered for authentic travel experiences.
                            </h2>
                            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto">
                                Every feature was built to solve the real friction points that make group travel chaotic.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                            {features.map((f, i) => {
                                const Icon = f.icon;
                                return (
                                    <div
                                        key={f.title}
                                        className="p-7 rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-sm hover:shadow-[0_20px_40px_-12px_rgba(15,23,42,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center text-white shadow-md mb-6`}>
                                                <Icon className="w-6 h-6" />
                                            </div>
                                            <span className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5">
                                                {f.tagline}
                                            </span>
                                            <h3 className="font-serif font-bold text-xl text-slate-900 tracking-tight mb-3">
                                                {f.title}
                                            </h3>
                                            <p className="text-slate-600 text-sm leading-relaxed mb-6">
                                                {f.desc}
                                            </p>
                                        </div>

                                        <div className="pt-5 border-t border-slate-100 space-y-2.5">
                                            {f.details.slice(0, 3).map((d) => (
                                                <div key={d} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                                                    <Check className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
                                                    <span>{d}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Comparison Matrix Table */}
                <section id="comparison" className="py-20 md:py-28 bg-white border-y border-slate-200/60">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4">
                                <Zap className="w-3.5 h-3.5 text-slate-600" />
                                Feature Breakdown
                            </div>
                            <h2 className="font-serif font-semibold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-4">
                                WanderWith vs. Other Travel Apps
                            </h2>
                            <p className="text-slate-600 text-base sm:text-lg max-w-xl mx-auto">
                                See why groups switch from fragmented apps to WanderWith.
                            </p>
                        </div>

                        <div className="rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm bg-white">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse min-w-[760px]">
                                    <thead>
                                        <tr className="border-b border-slate-200">
                                            <th className="py-5 px-6 align-bottom">
                                                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Capability</span>
                                            </th>
                                            {compareApps.map((app, i) => (
                                                <th
                                                    key={app}
                                                    className={`py-5 px-4 text-center align-bottom ${i === 0 ? "bg-slate-900" : ""}`}
                                                >
                                                    <span className={`block text-sm font-bold ${i === 0 ? "text-white" : "text-slate-900"}`}>{app}</span>
                                                    <span className="block text-[10px] font-semibold uppercase tracking-wider mt-0.5 text-slate-300 h-3.5">
                                                        {i === 0 ? "All-in-one" : ""}
                                                    </span>
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {comparisonData.map((row) => (
                                            <tr key={row.feature} className="border-b border-slate-100 hover:bg-slate-50/40 transition-colors">
                                                <td className="py-4 px-6">
                                                    <span className="block text-[14px] font-semibold text-slate-900">{row.feature}</span>
                                                    <span className="block text-[12px] text-slate-500">{row.note}</span>
                                                </td>
                                                {row.cells.map((v, i) => (
                                                    <td key={i} className={`py-4 px-4 text-center ${i === 0 ? "bg-slate-50" : ""}`}>
                                                        {v === true ? (
                                                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-900 text-white">
                                                                <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                                            </span>
                                                        ) : v === false ? (
                                                            <span className="text-slate-300 text-lg leading-none">–</span>
                                                        ) : (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-slate-300 text-slate-500 text-[11px] font-semibold whitespace-nowrap">
                                                                {v}
                                                            </span>
                                                        )}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                        {comparisonMeta.map((row) => (
                                            <tr key={row.label} className="border-b border-slate-100 last:border-b-0 bg-slate-50/40">
                                                <td className="py-4 px-6 text-[13px] font-bold uppercase tracking-wider text-slate-500">{row.label}</td>
                                                {row.values.map((val, i) => (
                                                    <td
                                                        key={i}
                                                        className={`py-4 px-4 text-center text-[12.5px] leading-snug ${i === 0 ? "bg-slate-50 font-bold text-slate-900" : "text-slate-600"}`}
                                                    >
                                                        {val}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Legend + source disclaimer */}
                        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-900 text-white">
                                    <Check className="w-2.5 h-2.5" strokeWidth={3} />
                                </span>
                                Included
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full border border-slate-300 text-slate-500 text-[10px] font-semibold">Limited</span>
                                Partial / paid tier
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="text-slate-300 text-base leading-none">–</span>
                                Not available
                            </span>
                        </div>
                        <p className="mt-3 text-center text-[11px] text-slate-400 max-w-2xl mx-auto">
                            Based on publicly documented features &amp; pricing as of 2026. Competitor apps evolve — check each provider for the latest.
                        </p>
                    </div>
                </section>

                {/* Final Download CTA */}
                <section className="py-20 md:py-28 text-center bg-slate-950 text-white relative overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-slate-500/10 rounded-full blur-[120px] pointer-events-none" />
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <h2 className="font-serif font-semibold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight mb-4">
                            Ready to upgrade your group trips?
                        </h2>
                        <p className="text-slate-400 text-base sm:text-lg mb-8 max-w-xl mx-auto">
                            Download WanderWith for free today and start planning your next journey in minutes.
                        </p>
                        <a
                            href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="apple-button inline-flex items-center gap-2.5 bg-white text-slate-900 px-8 py-4 rounded-full text-base font-bold hover:bg-slate-100 shadow-xl active:scale-95 transition-all"
                        >
                            <Image
                                src="/assets/icons8-google-play-store-100.png"
                                alt="Google Play"
                                width={20}
                                height={20}
                            />
                            <span>Download Free on Google Play</span>
                        </a>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
