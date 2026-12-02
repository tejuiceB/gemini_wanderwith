import { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import { CheckCircle2, XCircle, Smartphone, Users, Brain, Wallet } from "lucide-react";

export const metadata: Metadata = {
    title: "Best Google Travel Alternative (2026) | WanderWith AI Trip Planner",
    description:
        "Looking for a Google Travel alternative? WanderWith offers AI-powered itineraries, real-time group collaboration, budget tracking, and offline access - everything Google Travel doesn't.",
    keywords: [
        "google travel alternative",
        "google trips replacement",
        "better than google travel",
        "AI trip planner",
        "group travel app",
    ],
    alternates: { canonical: "https://www.wanderwith.online/alternatives/google-travel" },
    openGraph: {
        title: "Best Google Travel Alternative (2026) | WanderWith AI Trip Planner",
        description:
            "WanderWith offers AI-powered itineraries, real-time group collaboration, budget tracking, and offline access.",
        url: "https://www.wanderwith.online/alternatives/google-travel",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Best Google Travel Alternative (2026) | WanderWith AI Trip Planner",
        description:
            "WanderWith offers AI-powered itineraries, real-time group collaboration, budget tracking, and offline access.",
    },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "SoftwareApplication",
            name: "WanderWith – Google Travel Alternative",
            applicationCategory: "TravelApplication",
            operatingSystem: "Android",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            description:
                "The best Google Travel alternative with AI-powered itineraries, group collaboration, and budget tracking.",
            url: "https://www.wanderwith.online/alternatives/google-travel",
        },
        {
            "@type": "FAQPage",
            mainEntity: [
                {
                    "@type": "Question",
                    name: "What happened to Google Travel / Google Trips?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Google Trips was discontinued in August 2019. Google Travel (travel.google.com) remains but offers limited planning tools - primarily hotel and flight search with basic saved-trip lists. It lacks AI itinerary generation, group collaboration, and budget tracking features.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Is WanderWith free to use?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Yes, WanderWith is completely free. You get unlimited AI-generated itineraries, group trip planning, budget tracking, and real-time chat - all without any subscription or hidden fees.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Can WanderWith replace Google Travel for group trips?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Absolutely. Unlike Google Travel which has no group features, WanderWith is built for group planning from the ground up. Create a trip, invite friends with a code, vote on activities, split budgets, and chat in real time - all in one app.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Does WanderWith work offline?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Yes. WanderWith caches your itineraries and trip data locally so you can access your plans even without internet - perfect for traveling in areas with poor connectivity.",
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
                    name: "Google Travel Alternative",
                    item: "https://www.wanderwith.online/alternatives/google-travel",
                },
            ],
        },
    ],
};

const comparisonRows = [
    { feature: "AI-Generated Itineraries", wanderwith: true, google: false },
    { feature: "Group Collaboration", wanderwith: true, google: false },
    { feature: "Real-Time Group Chat", wanderwith: true, google: false },
    { feature: "Budget Tracking & Splitting", wanderwith: true, google: false },
    { feature: "Voting on Activities", wanderwith: true, google: false },
    { feature: "Offline Access", wanderwith: true, google: false },
    { feature: "Hotel / Flight Search", wanderwith: false, google: true },
    { feature: "Day-by-Day Itinerary Builder", wanderwith: true, google: false },
    { feature: "Smart Notifications", wanderwith: true, google: false },
    { feature: "Free to Use", wanderwith: true, google: true },
];

const reasons = [
    {
        icon: Brain,
        title: "AI Does the Planning",
        desc: "Tell WanderWith your destination, dates, and budget. The AI generates a complete day-by-day itinerary with places, timings, and local tips - no research required.",
    },
    {
        icon: Users,
        title: "Built for Groups",
        desc: "Google Travel is a solo tool. WanderWith lets your entire friend group join a trip, suggest places, vote on activities, and plan together in real time.",
    },
    {
        icon: Wallet,
        title: "Budget That Actually Works",
        desc: "Track shared expenses, split costs, and see per-person breakdowns. Google Travel has no budget features - WanderWith keeps everyone on the same page financially.",
    },
    {
        icon: Smartphone,
        title: "Mobile-First Experience",
        desc: "WanderWith is designed as a native mobile app with offline support. Access your itineraries, maps, and group chat even without internet connectivity.",
    },
];

export default function GoogleTravelAlternativePage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <main className="min-h-screen bg-white">
                {/* Hero */}
                <section className="pt-32 pb-20 bg-gradient-to-tr from-gray-50 via-white to-gray-50 relative overflow-hidden text-center">
                    <div className="absolute top-20 left-1/4 w-72 h-72 bg-slate-100 rounded-full blur-3xl opacity-40" />
                    <div className="container mx-auto px-6 relative z-10 max-w-4xl">
                        <nav className="flex items-center justify-center gap-1.5 text-sm text-gray-500 mb-8">
                            <Link href="/" className="hover:text-brand-accent transition-colors">Home</Link>
                            <span className="text-gray-300">/</span>
                            <Link href="/alternatives/wanderlog" className="hover:text-brand-accent transition-colors">Alternatives</Link>
                            <span className="text-gray-300">/</span>
                            <span className="text-gray-400">Google Travel</span>
                        </nav>
                        <span className="inline-block px-4 py-2 bg-brand-primary/5 rounded-full text-brand-primary font-semibold text-sm mb-6 tracking-wide border border-brand-primary/10">
                            Google Travel Alternative
                        </span>
                        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-8 font-serif leading-[1.1] tracking-tight">
                            Google Travel Stopped Innovating.<br />WanderWith Didn&apos;t.
                        </h1>
                        <p className="text-xl md:text-2xl text-gray-600 mb-10 leading-relaxed font-light max-w-3xl mx-auto">
                            Google Trips was shut down. Google Travel is just a flight and hotel search. If you want AI-powered itineraries, group planning, and budget tracking - WanderWith is the answer.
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
                            WanderWith vs Google Travel
                        </h2>
                        <p className="text-center text-brand-text-secondary mb-12 max-w-2xl mx-auto">
                            A side-by-side comparison of features that matter for trip planning in 2026.
                        </p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b-2 border-brand-border">
                                        <th className="py-4 px-4 text-brand-primary font-semibold">Feature</th>
                                        <th className="py-4 px-4 text-center text-brand-accent font-semibold">WanderWith</th>
                                        <th className="py-4 px-4 text-center text-gray-500 font-semibold">Google Travel</th>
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
                                                {row.google ? (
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
                            Why People Switch from Google Travel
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
                                    q: "What happened to Google Travel / Google Trips?",
                                    a: "Google Trips was discontinued in August 2019. Google Travel (travel.google.com) remains but offers limited planning tools - primarily hotel and flight search with basic saved-trip lists. It lacks AI itinerary generation, group collaboration, and budget tracking features.",
                                },
                                {
                                    q: "Is WanderWith free to use?",
                                    a: "Yes, WanderWith is completely free. You get unlimited AI-generated itineraries, group trip planning, budget tracking, and real-time chat - all without any subscription or hidden fees.",
                                },
                                {
                                    q: "Can WanderWith replace Google Travel for group trips?",
                                    a: "Absolutely. Unlike Google Travel which has no group features, WanderWith is built for group planning from the ground up. Create a trip, invite friends with a code, vote on activities, split budgets, and chat in real time - all in one app.",
                                },
                                {
                                    q: "Does WanderWith work offline?",
                                    a: "Yes. WanderWith caches your itineraries and trip data locally so you can access your plans even without internet - perfect for traveling in areas with poor connectivity.",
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
                            Ready to Upgrade from Google Travel?
                        </h2>
                        <p className="text-brand-text-secondary text-lg mb-8">
                            Plan smarter with AI-powered itineraries, real-time group collaboration, and effortless budget splitting.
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
