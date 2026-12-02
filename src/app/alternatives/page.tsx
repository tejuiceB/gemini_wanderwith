import { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

export const metadata: Metadata = {
    title: "Best Trip Planner App Alternatives (2026) - Compare & Switch to WanderWith",
    description:
        "Compare the best trip planning apps of 2026. See how WanderWith stacks up against TripIt, Wanderlog, Google Travel, and TripAdvisor. 100% free AI itineraries, group collaboration, budget tracking & more.",
    keywords: [
        "best trip planner app",
        "trip planner app comparison",
        "wanderlog alternative",
        "tripit alternative",
        "google travel alternative",
        "tripadvisor alternative",
        "free trip planning app",
        "best itinerary planner",
        "best travel planner app 2026",
        "group trip planner app",
    ],
    alternates: { canonical: "https://www.wanderwith.online/alternatives" },
    openGraph: {
        title: "Best Trip Planner App Alternatives (2026) - WanderWith",
        description:
            "Compare the best trip planning apps. See why travelers are switching to WanderWith for free AI itineraries and group trip planning.",
        url: "https://www.wanderwith.online/alternatives",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Best Trip Planner App Alternatives (2026)",
        description:
            "Compare the best trip planning apps. See why travelers are switching to WanderWith.",
    },
};

const alternatives = [
    {
        name: "WanderWith vs Wanderlog",
        slug: "wanderlog",
        desc: "Better group collaboration, built-in chat, polls, and a truly free experience with no paywall.",
    },
    {
        name: "WanderWith vs TripIt",
        slug: "tripit",
        desc: "AI-generated itineraries from scratch, real-time group planning, and budget tracking — all free.",
    },
    {
        name: "WanderWith vs Google Travel",
        slug: "google-travel",
        desc: "Dedicated group trip tools, shared budgets, polls, and a collaborative photo gallery Google Travel lacks.",
    },
    {
        name: "WanderWith vs TripAdvisor",
        slug: "tripadvisor",
        desc: "Full trip management beyond reviews — AI itineraries, group chat, expense splitting, and offline access.",
    },
];

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "CollectionPage",
            name: "Best Trip Planner App Alternatives (2026)",
            description:
                "Compare the best trip planning apps and see how WanderWith offers a better free alternative.",
            url: "https://www.wanderwith.online/alternatives",
            mainEntity: {
                "@type": "ItemList",
                itemListElement: alternatives.map((alt, i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    url: `https://www.wanderwith.online/alternatives/${alt.slug}`,
                    name: alt.name,
                })),
            },
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                { "@type": "ListItem", position: 2, name: "Alternatives", item: "https://www.wanderwith.online/alternatives" },
            ],
        },
    ],
};

export default function AlternativesPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <main className="min-h-screen bg-white">
                <section className="relative pt-32 pb-20 md:pb-28 bg-white border-b border-slate-200/60 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-slate-500/10 via-slate-500/8 to-slate-500/8 rounded-full blur-[140px] pointer-events-none" />

                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <Link href="/" className="hover:text-slate-600 transition-colors">Home</Link>
                            <span>/</span>
                            <span className="text-slate-900">Alternatives</span>
                        </nav>

                        <h1 className="font-serif text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-6">
                            Best Trip Planner App Alternatives in 2026
                        </h1>
                        <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
                            Looking for a better trip planning app? Compare WanderWith with the most popular travel planners and see why groups, solo travelers, and agencies are making the switch.
                        </p>
                    </div>
                </section>

                <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    {/* Why WanderWith */}
                    <div className="mb-16 p-8 rounded-3xl bg-slate-50 border border-slate-200/60">
                        <h2 className="text-2xl font-bold text-slate-900 mb-4 font-serif">Why Travelers Choose WanderWith</h2>
                        <div className="grid sm:grid-cols-3 gap-6">
                            <div className="flex items-start gap-3">
                                <Sparkles className="w-5 h-5 text-slate-700 mt-0.5 shrink-0" />
                                <div>
                                    <p className="font-semibold text-slate-900 text-sm">100% Free, No Paywall</p>
                                    <p className="text-slate-600 text-sm">Every feature available at zero cost. No premium tier, no ads.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <CheckCircle2 className="w-5 h-5 text-slate-700 mt-0.5 shrink-0" />
                                <div>
                                    <p className="font-semibold text-slate-900 text-sm">AI Itinerary + Group Tools</p>
                                    <p className="text-slate-600 text-sm">AI-generated day-by-day plans with group chat, polls, and budgets built-in.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <ShieldCheck className="w-5 h-5 text-slate-700 mt-0.5 shrink-0" />
                                <div>
                                    <p className="font-semibold text-slate-900 text-sm">Privacy-First</p>
                                    <p className="text-slate-600 text-sm">No tracking ads, no data selling. Your trips are private by default.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Comparison Cards */}
                    <h2 className="text-2xl font-bold text-slate-900 mb-8 font-serif">Detailed Comparisons</h2>
                    <div className="grid gap-6">
                        {alternatives.map((alt) => (
                            <Link
                                key={alt.slug}
                                href={`/alternatives/${alt.slug}`}
                                className="group flex items-center justify-between p-6 rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all bg-white"
                            >
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-slate-700 transition-colors">
                                        {alt.name}
                                    </h3>
                                    <p className="text-slate-600 text-sm">{alt.desc}</p>
                                </div>
                                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-1 transition-all shrink-0 ml-4" />
                            </Link>
                        ))}
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
