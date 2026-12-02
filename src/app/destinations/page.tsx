import { Metadata } from "next";
import Link from "next/link";
import { destinations } from "@/lib/destinationData";
import Footer from "@/components/Footer";
import DestinationsClient from "./DestinationsClient";
import { Compass, MapPin, Sparkles, Globe, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
    title: "Group Trip Destinations & AI Travel Guides - WanderWith",
    description:
        "Explore 20+ top group trip destinations worldwide. Free AI-powered itineraries, realistic budget breakdowns, travel tips, and planning tools for Goa, Bali, Manali, Kerala, Thailand, Dubai, Paris, and more.",
    keywords: [
        "group trip destinations",
        "best places for friend trips",
        "trip planner destinations",
        "AI travel guide",
        "WanderWith destinations",
        "India group trips",
        "international group travel",
        "vacation itinerary planner",
    ],
    alternates: { canonical: "https://www.wanderwith.online/destinations" },
    openGraph: {
        title: "Group Trip Destinations & AI Travel Guides - WanderWith",
        description: "Explore 20+ top group trip destinations with AI-powered itineraries, budget breakdowns, and travel tips.",
        url: "https://www.wanderwith.online/destinations",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Group Trip Destinations & AI Travel Guides - WanderWith",
        description: "Explore 20+ top group trip destinations with AI-powered itineraries, budget breakdowns, and travel tips.",
    },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "CollectionPage",
            name: "Group Trip Destinations & Travel Guides",
            description: "Browse 20+ popular group trip destinations with AI-powered travel guides and itineraries by WanderWith.",
            url: "https://www.wanderwith.online/destinations",
            mainEntity: {
                "@type": "ItemList",
                itemListElement: destinations.map((d, i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    url: `https://www.wanderwith.online/destinations/${d.slug}`,
                    name: `Group Trip to ${d.name}, ${d.country}`,
                })),
            },
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                { "@type": "ListItem", position: 2, name: "Destinations", item: "https://www.wanderwith.online/destinations" },
            ],
        },
    ],
};

export default function DestinationsPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <main className="min-h-screen bg-slate-50/50">
                {/* Hero Header */}
                <section className="relative pt-32 pb-16 md:pb-24 bg-white border-b border-slate-200/60 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-tr from-slate-500/10 via-slate-500/8 to-slate-500/8 rounded-full blur-[140px] pointer-events-none" />

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                        <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-500 mb-6">
                            <Link href="/" className="hover:text-slate-600 transition-colors">Home</Link>
                            <span>/</span>
                            <span className="text-slate-900">Destinations</span>
                        </nav>

                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider mb-6 shadow-sm">
                            <Compass className="w-3.5 h-3.5" />
                            Curated Travel Intelligence
                        </div>

                        <h1 className="font-serif font-semibold text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-[-0.03em] leading-[1.08] max-w-4xl mx-auto mb-6">
                            Group Trip Destinations &amp; AI Guides
                        </h1>

                        <p className="text-slate-600 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                            Complete day-by-day itineraries, transparent budget breakdowns, best times to visit, and insider travel tips tailored for friends traveling together.
                        </p>
                    </div>
                </section>

                {/* Interactive Filterable Destinations Client */}
                <DestinationsClient destinations={destinations} />
            </main>
            <Footer />
        </>
    );
}
