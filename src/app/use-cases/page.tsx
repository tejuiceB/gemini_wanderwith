import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Footer from "@/components/Footer";
import {
    Users,
    HeartHandshake,
    Compass,
    GraduationCap,
    Briefcase,
    Building2,
    Heart,
    CheckCircle2,
    ArrowRight,
    Sparkles,
    Calendar,
    Laptop,
    Globe,
    Shield,
} from "lucide-react";

export const metadata: Metadata = {
    title: "WanderWith Use Cases - Group Trips, Solo Travel, College Expeditions, Agencies & More",
    description:
        "Explore how WanderWith empowers friend groups, families, solo travelers, college students, corporate teams, couples, digital nomads, and travel agencies to plan and manage trips effortlessly.",
    keywords: [
        "WanderWith use cases",
        "group trip planning app",
        "college trip planner",
        "family vacation app",
        "solo travel organizer",
        "travel agency software",
        "corporate team outing planner",
        "couple trip app",
        "digital nomad travel planner",
    ],
    alternates: { canonical: "https://www.wanderwith.online/use-cases" },
    openGraph: {
        title: "WanderWith Use Cases - Who Is It For?",
        description:
            "Friend groups, families, solo travelers, college students, corporate teams, couples, digital nomads, and travel agencies.",
        url: "https://www.wanderwith.online/use-cases",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "WanderWith Use Cases - Who Is It For?",
        description: "Friend groups, families, solo travelers, college students, corporate teams, couples, and travel agencies.",
    },
};

const useCases = [
    {
        title: "Friend Group Vacations & Road Trips",
        shortName: "Friends",
        icon: Users,
        image: "https://images.unsplash.com/photo-1539635278303-d4002c07eae3?q=80&w=1200&auto=format&fit=crop",
        imageAlt: "Group of friends laughing and traveling on a scenic getaway",
        subtitle: "3 to 15 friends planning weekend getaways, beach trips, or road trips",
        description:
            "Eliminate 800-message WhatsApp group debates, messy lost Google Sheets, and awkward post-trip bill settlements. WanderWith provides a single unified workspace where every friend has an equal voice.",
        features: [
            "1-tap shareable invite link with instant live cloud sync",
            "Interactive democratic voting polls for hotels, dining spots, and activities",
            "In-trip group chat with photo sharing and pin announcements",
            "Automated multi-currency expense ledger with net-debt settlement calculations",
            "Shared photo vault keeping high-resolution vacation memories organized",
        ],
        scenario:
            "Planning a 4-day Goa vacation with 8 friends. AI generates day schedules, everyone votes on beach clubs, bills are split transparently, and photos live in a shared vault.",
    },
    {
        title: "Multi-Generational Family Vacations",
        shortName: "Families",
        icon: HeartHandshake,
        image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1200&auto=format&fit=crop",
        imageAlt: "Multi-generational family walking together in nature",
        subtitle: "Parents, kids, and grandparents traveling across generations",
        description:
            "Balance diverse age groups, dietary preferences, and pacing needs. WanderWith gives every family member easy access to the timeline and booking confirmations without overwhelming non-tech-savvy relatives.",
        features: [
            "AI balances kid-friendly attractions with cultural heritage sites and rest buffers",
            "Clean view-only access for relatives who prefer simple reading without editing",
            "Visual expense gauge keeps multi-family vacation budgets transparent",
            "Centralized storage for flight tickets, hotel vouchers, and driver contacts",
            "100% offline access when visiting remote hill stations or national parks",
        ],
        scenario:
            "A family of 9 visits Rajasthan. Parents track flight confirmations, AI schedules royal palaces and kid activities, and grandparents view the day's itinerary anytime on their phone.",
    },
    {
        title: "Solo Backpackers & Remote Explorers",
        shortName: "Solo",
        icon: Compass,
        image: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?q=80&w=1200&auto=format&fit=crop",
        imageAlt: "Solo backpacker overlooking scenic mountain peak",
        subtitle: "One traveler, one backpack, one impeccably organized journey",
        description:
            "Have a 24/7 AI travel co-pilot that crafts day-by-day itineraries, organizes local bookings, and shares safe real-time location itineraries with loved ones back home.",
        features: [
            "Generates comprehensive itineraries tailored to your exact pace and daily budget",
            "Caches maps, day schedules, and emergency contacts for offline exploration",
            "Centralizes hostel bookings, train tickets, and itinerary notes in one hub",
            "Shareable read-only link lets family at home follow your trip schedule safely",
            "AI Co-Pilot provides real-time rain alternatives and quiet local spot suggestions",
        ],
        scenario:
            "Backpacking through Southeast Asia for 3 weeks. AI maps out transit routes and street food markets across Vietnam and Thailand, with all bookings organized offline.",
    },
    {
        title: "College Expeditions & Student Budgets",
        shortName: "Students",
        icon: GraduationCap,
        image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1200&auto=format&fit=crop",
        imageAlt: "College students on a mountain hiking adventure",
        subtitle: "Large student groups, tight budgets, maximum adventure",
        description:
            "Student trips with 15+ members need fast democratic decision-making and strict budget tracking. WanderWith is 100% free with zero paywalls for student travelers.",
        features: [
            "100% free forever with no subscription limits on group size or trips",
            "Democratic voting polls eliminate endless 'where should we eat?' arguments",
            "Live expense ledger ensures nobody gets stuck footing the group bill",
            "Shared photo vault ensures everyone gets all vacation memories from day one",
            "Multi-currency conversion handles international student backpacking getaways",
        ],
        scenario:
            "A batch of 18 college students plans a Manali trek. Quick polls finalize base camp dates, budget logs split taxi costs, and shared albums keep all mountain memories.",
    },
    {
        title: "Couples & Romantic Getaways",
        shortName: "Couples",
        icon: Heart,
        image: "https://images.unsplash.com/photo-1515238152791-8216bfdf89a7?q=80&w=1200&auto=format&fit=crop",
        imageAlt: "Couple standing together on a tropical beach at sunset",
        subtitle: "Co-planning anniversaries, honeymoons, and weekend retreats",
        description:
            "Co-create special itineraries together in real time. Save secret viewpoints, romantic dining reservations, and capture cherished moments in a private shared album.",
        features: [
            "Seamless two-person real-time editing and shared wishlists",
            "AI recommends romantic sunset viewpoints and scenic hidden gems",
            "Private gallery vault for your vacation memories together",
            "Zero ads and clean distraction-free Apple design aesthetic",
        ],
        scenario:
            "Organizing a 7-day Bali honeymoon. Both partners add beach clubs and spa bookings, AI schedules scenic temple visits, and vacation photos are preserved forever.",
    },
    {
        title: "Corporate Offsites & Team Retreats",
        shortName: "Corporate",
        icon: Briefcase,
        image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1200&auto=format&fit=crop",
        imageAlt: "Corporate team gathered together during an outdoor retreat",
        subtitle: "Team leaders, HR managers, and corporate outing organizers",
        description:
            "Keep 20+ team members synchronized during company offsites, hackathons, and retreats. Broadcast daily agendas, activity options, and venue contacts effortlessly.",
        features: [
            "Broadcast pinned announcements for team departure times and meeting rooms",
            "Group polls to select team-building activities and dinner venues",
            "Centralized document repository for flight tickets and resort maps",
            "Transparent corporate expense logging for company reimbursement claims",
        ],
        scenario:
            "A tech startup organizes a 3-day team retreat to Coorg. HR pins workshop times, employees vote on team adventures, and expenses are logged cleanly for finance.",
    },
    {
        title: "Digital Nomads & Long-Term Workers",
        shortName: "Nomads",
        icon: Laptop,
        image: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?q=80&w=1200&auto=format&fit=crop",
        imageAlt: "Digital nomad working on laptop at beachside cafe",
        subtitle: "Remote professionals balancing work, travel, and multi-city stays",
        description:
            "Organize multi-week slow travel itineraries that balance coworking spaces, local sightseeing, transit days, and expense tracking across multiple countries.",
        features: [
            "Structure multi-city monthly itineraries with work vs travel day tags",
            "Organize long-term accommodation bookings, SIM card details, and visa documents",
            "Multi-currency budget tracker converts expenses into your home currency",
            "100% offline access when working from remote mountain or beach locations",
        ],
        scenario:
            "A digital nomad spends 2 months in Thailand and Malaysia. WanderWith organizes coworking cafe stops, weekend island trips, and converts Baht and Ringgit costs into USD.",
    },
    {
        title: "Travel Agencies & Tour Operators",
        shortName: "Agencies",
        icon: Building2,
        image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=1200&auto=format&fit=crop",
        imageAlt: "Tour guide leading a group expedition",
        subtitle: "Tour operators, travel agents, and commercial trip leaders",
        description:
            "Upgrade from outdated PDFs to dynamic, interactive mobile trip packages. Deliver a modern, branded client experience with live updates and group coordination.",
        features: [
            "Dedicated Agency Hub to build, manage, and broadcast digital tour packages",
            "Publish verified itineraries to WanderWith's public Explore directory",
            "Deliver modern mobile links directly to clients' phones",
            "Broadcast schedule updates, meeting points, and packing lists to departure groups",
        ],
        scenario:
            "A boutique travel agency organizes a Spiti Valley bike expedition. Clients receive a branded WanderWith link with live schedules, packing lists, and day-by-day routes.",
    },
];

export default function UseCasesPage() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                name: "WanderWith Use Cases",
                url: "https://www.wanderwith.online/use-cases",
                description: "Explore how WanderWith helps friend groups, families, solo travelers, college students, corporate teams, couples, digital nomads, and travel agencies.",
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                    { "@type": "ListItem", position: 2, name: "Use Cases", item: "https://www.wanderwith.online/use-cases" },
                ],
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <main className="min-h-screen bg-slate-50/50">
                {/* Hero Header */}
                <section className="relative pt-28 pb-16 md:pb-20 bg-white border-b border-slate-200/60 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-slate-900/5 rounded-full blur-[140px] pointer-events-none" />

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
                            <span>/</span>
                            <span className="text-slate-900">Use Cases</span>
                        </nav>

                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider mb-5 shadow-xs">
                            <Sparkles className="w-3.5 h-3.5 text-slate-600" />
                            Versatile Travel Utility
                        </div>

                        <h1 className="font-serif font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-900 tracking-[-0.03em] leading-[1.1] max-w-3xl mb-4">
                            Tailored for how every traveler explores the world.
                        </h1>

                        <p className="text-slate-600 text-sm sm:text-base md:text-lg max-w-2xl leading-relaxed mb-8">
                            Whether planning a spontaneous weekend with friends, a family vacation, a corporate retreat, or managing agency tour groups, WanderWith adapts to your exact needs.
                        </p>

                        <div
                            className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]"
                            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                        >
                            {useCases.map((uc) => (
                                <a
                                    key={uc.title}
                                    href={`#${uc.shortName.toLowerCase()}`}
                                    className="apple-button px-4 py-2 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 shadow-xs transition-all whitespace-nowrap"
                                >
                                    {uc.shortName}
                                </a>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Use Cases Deep Dive Grid - Compact Tight Spacing */}
                <section className="py-12 md:py-20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 md:space-y-12">
                        {useCases.map((uc, index) => {
                            const Icon = uc.icon;
                            const isReversed = index % 2 === 1;

                            return (
                                <div
                                    key={uc.title}
                                    id={uc.shortName.toLowerCase()}
                                    className="scroll-mt-28 p-6 sm:p-7 md:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch overflow-hidden"
                                >
                                    {/* Text Content Column */}
                                    <div className={`lg:col-span-7 flex flex-col justify-between ${isReversed ? "lg:order-2" : "lg:order-1"}`}>
                                        <div>
                                            <div className="flex items-center gap-3 mb-2.5">
                                                <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-xs shrink-0">
                                                    <Icon className="w-5 h-5 text-slate-300" />
                                                </div>
                                                <div>
                                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                                                        Use Case &bull; {uc.shortName}
                                                    </span>
                                                    <h2 className="font-serif font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
                                                        {uc.title}
                                                    </h2>
                                                </div>
                                            </div>

                                            <p className="text-slate-500 text-xs font-medium mb-3 italic">
                                                {uc.subtitle}
                                            </p>

                                            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">
                                                {uc.description}
                                            </p>

                                            {/* Capabilities Checklist */}
                                            <div className="space-y-2">
                                                {uc.features.map((feat) => (
                                                    <div key={feat} className="flex items-start gap-2 text-xs text-slate-700">
                                                        <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
                                                        <span>{feat}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between">
                                            <span className="text-[11px] font-semibold text-slate-500">
                                                No paywalls &bull; Free forever
                                            </span>
                                            <a
                                                href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-bold text-slate-900 hover:text-slate-700 inline-flex items-center gap-1 group"
                                            >
                                                <span>Try with your group</span>
                                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                            </a>
                                        </div>
                                    </div>

                                    {/* Compact Visual Container Column (Image + Real Scenario Quote) */}
                                    <div className={`lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-50 flex flex-col justify-between ${isReversed ? "lg:order-1" : "lg:order-2"}`}>
                                        {/* Cover Image Header - Compact Aspect Ratio */}
                                        <div className="relative aspect-[16/9] lg:aspect-[16/10] w-full bg-slate-200 group overflow-hidden shrink-0">
                                            <Image
                                                src={uc.image}
                                                alt={uc.imageAlt}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                                sizes="(max-width: 1024px) 100vw, 40vw"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-90" />
                                            <div className="absolute bottom-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-white/90 shadow-xs">
                                                {uc.shortName} Experience
                                            </div>
                                        </div>

                                        {/* Integrated Real Scenario Quote Box */}
                                        <div className="p-4 sm:p-5 flex flex-col justify-between flex-1">
                                            <div>
                                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 text-[10px] font-bold uppercase tracking-wider mb-2 shadow-xs">
                                                    <Calendar className="w-3 h-3 text-slate-600" />
                                                    Real-World Scenario
                                                </div>
                                                <p className="text-slate-700 text-xs leading-relaxed italic">
                                                    &ldquo;{uc.scenario}&rdquo;
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Final CTA */}
                <section className="py-16 md:py-24 text-center bg-slate-900 text-white relative overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-white/5 rounded-full blur-[120px] pointer-events-none" />
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-white tracking-tight mb-3">
                            Start planning your next adventure today.
                        </h2>
                        <p className="text-slate-300 text-sm sm:text-base mb-6 max-w-xl mx-auto">
                            WanderWith is 100% free with no ads and no subscription walls.
                        </p>
                        <a
                            href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="apple-button inline-flex items-center gap-2 bg-white text-slate-900 px-7 py-3.5 rounded-full text-sm font-bold hover:bg-slate-100 shadow-xl active:scale-95 transition-all"
                        >
                            <Sparkles className="w-4 h-4 text-slate-900" />
                            <span>Get WanderWith Free</span>
                        </a>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
