import { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import { CheckCircle2, XCircle, Star, Map, MessageCircle, Calculator } from "lucide-react";

export const metadata: Metadata = {
    title: "Best TripAdvisor Alternative for Trip Planning (2026) | WanderWith",
    description:
        "TripAdvisor is great for reviews - but terrible for planning. WanderWith is the best TripAdvisor alternative with AI itineraries, group collaboration, budget tracking, and real-time chat.",
    keywords: [
        "tripadvisor alternative",
        "better than tripadvisor for planning",
        "apps like tripadvisor",
        "trip planning app",
        "AI itinerary planner",
    ],
    alternates: { canonical: "https://www.wanderwith.online/alternatives/tripadvisor" },
    openGraph: {
        title: "Best TripAdvisor Alternative for Trip Planning (2026) | WanderWith",
        description:
            "TripAdvisor is great for reviews - but terrible for planning. WanderWith gives you AI itineraries, group collaboration, and budget tracking.",
        url: "https://www.wanderwith.online/alternatives/tripadvisor",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Best TripAdvisor Alternative for Trip Planning (2026) | WanderWith",
        description:
            "TripAdvisor is great for reviews - but terrible for planning. WanderWith gives you AI itineraries, group collaboration, and budget tracking.",
    },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "SoftwareApplication",
            name: "WanderWith – TripAdvisor Alternative",
            applicationCategory: "TravelApplication",
            operatingSystem: "Android",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            description:
                "The best TripAdvisor alternative for group trip planning with AI-powered itineraries and budget tracking.",
            url: "https://www.wanderwith.online/alternatives/tripadvisor",
        },
        {
            "@type": "FAQPage",
            mainEntity: [
                {
                    "@type": "Question",
                    name: "Is TripAdvisor good for trip planning?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "TripAdvisor excels at reviews and restaurant/hotel discovery but isn't designed for trip planning. It has no itinerary builder, no group collaboration, and no budget tracking. WanderWith is purpose-built for planning trips from start to finish.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Why switch from TripAdvisor to WanderWith?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "WanderWith automates the entire planning process with AI - generating day-by-day itineraries, budget breakdowns, and activity suggestions. Plus, it's built for groups with real-time collaboration, voting, and expense splitting. TripAdvisor is a review site, not a planner.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Can I still use TripAdvisor reviews with WanderWith?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Absolutely! Use TripAdvisor to read reviews and discover places, then use WanderWith to organize everything into a structured itinerary, coordinate with your group, and manage the trip budget. They complement each other well.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Is WanderWith free?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Yes, WanderWith is completely free. AI itinerary generation, group planning, budget tracking, and real-time chat are all included at no cost.",
                    },
                },
            ],
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                { "@type": "ListItem", position: 2, name: "Alternatives", item: "https://www.wanderwith.online/alternatives" },
                {
                    "@type": "ListItem",
                    position: 3,
                    name: "TripAdvisor Alternative",
                    item: "https://www.wanderwith.online/alternatives/tripadvisor",
                },
            ],
        },
    ],
};

const comparisonRows = [
    { feature: "AI-Generated Itineraries", wanderwith: true, ta: false },
    { feature: "Day-by-Day Planning", wanderwith: true, ta: false },
    { feature: "Group Collaboration", wanderwith: true, ta: false },
    { feature: "Real-Time Chat", wanderwith: true, ta: false },
    { feature: "Budget Tracking & Splitting", wanderwith: true, ta: false },
    { feature: "Voting on Activities", wanderwith: true, ta: false },
    { feature: "Restaurant / Hotel Reviews", wanderwith: false, ta: true },
    { feature: "Booking Integration", wanderwith: false, ta: true },
    { feature: "Offline Access", wanderwith: true, ta: false },
    { feature: "Free to Use", wanderwith: true, ta: true },
];

const reasons = [
    {
        icon: Map,
        title: "Planning, Not Just Reviews",
        desc: "TripAdvisor tells you what's good. WanderWith actually plans the trip - AI generates complete itineraries with timings, routes, and local tips.",
    },
    {
        icon: MessageCircle,
        title: "Real Group Collaboration",
        desc: "Stop sharing TripAdvisor links in WhatsApp. WanderWith lets everyone join the trip, suggest activities, vote on plans, and chat - all in one place.",
    },
    {
        icon: Calculator,
        title: "Budget Management Built In",
        desc: "Know exactly what your trip will cost before you go. Track shared expenses, split costs, and stay on budget - something TripAdvisor never offered.",
    },
    {
        icon: Star,
        title: "AI That Knows You",
        desc: "WanderWith's AI learns your preferences - adventure vs. relaxation, street food vs. fine dining, budget vs. luxury - and tailors every itinerary to your group's style.",
    },
];

export default function TripAdvisorAlternativePage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <main className="min-h-screen bg-white">
                {/* Hero */}
                <section className="pt-32 pb-20 bg-gradient-to-tr from-gray-50 via-white to-gray-50 relative overflow-hidden text-center">
                    <div className="absolute top-20 right-1/4 w-72 h-72 bg-slate-100 rounded-full blur-3xl opacity-40" />
                    <div className="container mx-auto px-6 relative z-10 max-w-4xl">
                        <nav className="flex items-center justify-center gap-1.5 text-sm text-gray-500 mb-8">
                            <Link href="/" className="hover:text-brand-accent transition-colors">Home</Link>
                            <span className="text-gray-300">/</span>
                            <Link href="/alternatives/wanderlog" className="hover:text-brand-accent transition-colors">Alternatives</Link>
                            <span className="text-gray-300">/</span>
                            <span className="text-gray-400">TripAdvisor</span>
                        </nav>
                        <span className="inline-block px-4 py-2 bg-brand-primary/5 rounded-full text-brand-primary font-semibold text-sm mb-6 tracking-wide border border-brand-primary/10">
                            TripAdvisor Alternative
                        </span>
                        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-8 font-serif leading-[1.1] tracking-tight">
                            Reviews Are Great.<br />But You Need a Plan.
                        </h1>
                        <p className="text-xl md:text-2xl text-gray-600 mb-10 leading-relaxed font-light max-w-3xl mx-auto">
                            TripAdvisor helps you pick restaurants and hotels. WanderWith helps you plan the entire trip - with AI itineraries, group coordination, and budget tracking your group actually needs.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <a
                                href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                                className="inline-flex items-center justify-center px-8 py-3.5 bg-brand-primary text-white rounded-full font-semibold hover:bg-brand-primary/90 transition-colors"
                            >
                                Download WanderWith Free
                            </a>
                            <Link
                                href="/features"
                                className="inline-flex items-center justify-center px-8 py-3.5 border border-brand-border text-brand-primary rounded-full font-semibold hover:bg-brand-bg-alt transition-colors"
                            >
                                See All Features
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Comparison Table */}
                <section className="py-20 bg-white">
                    <div className="max-w-4xl mx-auto px-6">
                        <h2 className="font-serif font-bold text-3xl sm:text-4xl text-center text-brand-primary mb-4">
                            WanderWith vs TripAdvisor
                        </h2>
                        <p className="text-center text-brand-text-secondary mb-12 max-w-2xl mx-auto">
                            TripAdvisor is a review platform. WanderWith is a trip planner. Here&apos;s how they compare for planning.
                        </p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b-2 border-brand-border">
                                        <th className="py-4 px-4 text-brand-primary font-semibold">Feature</th>
                                        <th className="py-4 px-4 text-center text-brand-accent font-semibold">WanderWith</th>
                                        <th className="py-4 px-4 text-center text-gray-500 font-semibold">TripAdvisor</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {comparisonRows.map((row) => (
                                        <tr key={row.feature} className="border-b border-brand-border/50">
                                            <td className="py-3.5 px-4 text-brand-text-secondary">{row.feature}</td>
                                            <td className="py-3.5 px-4 text-center">
                                                {row.wanderwith ? (
                                                    <CheckCircle2 className="w-5 h-5 text-slate-500 mx-auto" />
                                                ) : (
                                                    <XCircle className="w-5 h-5 text-gray-300 mx-auto" />
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-center">
                                                {row.ta ? (
                                                    <CheckCircle2 className="w-5 h-5 text-slate-500 mx-auto" />
                                                ) : (
                                                    <XCircle className="w-5 h-5 text-gray-300 mx-auto" />
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* Why Switch */}
                <section className="py-20 bg-brand-bg-alt">
                    <div className="max-w-5xl mx-auto px-6">
                        <h2 className="font-serif font-bold text-3xl sm:text-4xl text-center text-brand-primary mb-12">
                            Why WanderWith Beats TripAdvisor for Planning
                        </h2>
                        <div className="grid md:grid-cols-2 gap-8">
                            {reasons.map((r) => (
                                <div key={r.title} className="bg-white p-8 rounded-2xl border border-brand-border">
                                    <r.icon className="w-8 h-8 text-brand-accent mb-4" />
                                    <h3 className="font-semibold text-xl text-brand-primary mb-2">{r.title}</h3>
                                    <p className="text-brand-text-secondary leading-relaxed">{r.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section className="py-20 bg-white">
                    <div className="max-w-3xl mx-auto px-6">
                        <h2 className="font-serif font-bold text-3xl text-center text-brand-primary mb-12">
                            Frequently Asked Questions
                        </h2>
                        <div className="space-y-6">
                            {[
                                {
                                    q: "Is TripAdvisor good for trip planning?",
                                    a: "TripAdvisor excels at reviews and restaurant/hotel discovery but isn't designed for trip planning. It has no itinerary builder, no group collaboration, and no budget tracking. WanderWith is purpose-built for planning trips from start to finish.",
                                },
                                {
                                    q: "Why switch from TripAdvisor to WanderWith?",
                                    a: "WanderWith automates the entire planning process with AI - generating day-by-day itineraries, budget breakdowns, and activity suggestions. Plus, it's built for groups with real-time collaboration, voting, and expense splitting.",
                                },
                                {
                                    q: "Can I still use TripAdvisor reviews with WanderWith?",
                                    a: "Absolutely! Use TripAdvisor to read reviews and discover places, then use WanderWith to organize everything into a structured itinerary, coordinate with your group, and manage the trip budget.",
                                },
                                {
                                    q: "Is WanderWith free?",
                                    a: "Yes, WanderWith is completely free. AI itinerary generation, group planning, budget tracking, and real-time chat are all included at no cost.",
                                },
                            ].map((faq) => (
                                <div key={faq.q} className="border border-brand-border rounded-xl p-6">
                                    <h3 className="font-semibold text-brand-primary mb-2">{faq.q}</h3>
                                    <p className="text-brand-text-secondary leading-relaxed">{faq.a}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="py-20 bg-gradient-to-b from-brand-bg-alt to-white">
                    <div className="max-w-2xl mx-auto px-6 text-center">
                        <h2 className="font-serif font-bold text-3xl text-brand-primary mb-4">
                            Stop Browsing Reviews. Start Planning.
                        </h2>
                        <p className="text-brand-text-secondary text-lg mb-8">
                            WanderWith turns destination ideas into actionable group itineraries in seconds. Download free today.
                        </p>
                        <a
                            href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                            className="inline-flex items-center justify-center px-8 py-3.5 bg-brand-primary text-white rounded-full font-semibold hover:bg-brand-primary/90 transition-colors"
                        >
                            Download WanderWith Free
                        </a>
                    </div>
                </section>

                <Footer />
            </main>
        </>
    );
}
