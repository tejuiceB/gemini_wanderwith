import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import {
    MapPin,
    Mail,
    ArrowRight,
    Users,
    Compass,
    Calendar,
    Wallet,
    Vote,
    Camera,
    Smartphone,
} from "lucide-react";

export const metadata: Metadata = {
    title: "About Us - Our Story & Team | WanderWith",
    description:
        "Learn why we built WanderWith, our mission to make group travel effortless, and meet the founders behind the app.",
    keywords: [
        "about WanderWith",
        "WanderWith story",
        "WanderWith founders",
        "Tejas Bhurbhure",
        "Aryan Kadbe",
        "Dipanshu Mude",
        "group travel app story",
    ],
    alternates: { canonical: "https://www.wanderwith.online/about" },
    openGraph: {
        title: "About Us - Our Story & Team | WanderWith",
        description: "Why we built WanderWith and the team making group travel effortless.",
        url: "https://www.wanderwith.online/about",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "About Us - Our Story & Team | WanderWith",
        description: "Why we built WanderWith and the team making group travel effortless.",
    },
};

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
                "WanderWith is a free, collaborative group travel app founded in April 2026 to make planning, budgeting, and sharing trips effortless.",
            sameAs: [
                "https://play.google.com/store/apps/details?id=com.tejuice.wanderwith",
            ],
            founder: [
                {
                    "@type": "Person",
                    name: "Tejas Bhurbhure",
                    jobTitle: "Co-Founder & CEO",
                },
                {
                    "@type": "Person",
                    name: "Aryan Kadbe",
                    jobTitle: "Co-Founder & CTO",
                },
                {
                    "@type": "Person",
                    name: "Dipanshu Mude",
                    jobTitle: "Product & Operations Lead",
                },
            ],
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                { "@type": "ListItem", position: 2, name: "About" },
            ],
        },
    ],
};

const productHighlights = [
    {
        icon: Compass,
        title: "Collaborative Itineraries",
        desc: "Build day-by-day plans together in real time. Everyone sees the latest version with zero spreadsheet confusion.",
    },
    {
        icon: Wallet,
        title: "Shared Expense Splitter",
        desc: "Log bills on the go, split costs fairly, and settle up with one tap so money never creates awkward moments.",
    },
    {
        icon: Vote,
        title: "Democratic Group Polls",
        desc: "Vote on stays, dates, and dining spots without getting lost in endless chat debates.",
    },
    {
        icon: Camera,
        title: "Shared Photo Vault",
        desc: "One central album where everyone uploads high-resolution photos organized neatly by trip day.",
    },
];

const team = [
    {
        name: "Tejas Bhurbhure",
        role: "Co-Founder & CEO",
        bio: "Leads the vision, strategy and growth of WanderWith. Passionate about building AI-powered travel experiences.",
        image: "/team/Tejas.png",
        linkedin: "https://www.linkedin.com/in/tejas-bhurbhure-b35b0b218/",
    },
    {
        name: "Aryan Kadbe",
        role: "Co-Founder & CTO",
        bio: "Drives technology, AI innovation and product development to build a scalable and intelligent travel platform.",
        image: "/team/Aryan.jpeg",
        linkedin: "https://www.linkedin.com/in/aryankadbe/",
    },
    {
        name: "Dipanshu Mude",
        role: "Product & Operations Lead",
        bio: "Ensures smooth product execution, operations and partnerships to deliver the best experience for our users.",
        image: "/team/Dipanshu.jpeg",
        linkedin: "https://www.linkedin.com/in/dipanshu-mude/",
    },
    {
        name: "Growth & Marketing",
        role: "Growth & Marketing Lead",
        bio: "Focuses on user growth, branding and community building to bring WanderWith to travelers worldwide.",
        image: null,
        linkedin: "https://www.linkedin.com/",
    },
];

function LinkedInIcon({ className = "w-5 h-5" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="#0A66C2">
            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
    );
}

export default function AboutPage() {
    return (
        <>
            <main className="min-h-screen bg-white text-slate-900">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />

                {/* ========================================================================= */}
                {/* 1. MINIMAL MONOCHROME HERO */}
                {/* ========================================================================= */}
                <section className="pt-32 pb-16 md:pb-24 border-b border-slate-200">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-500">
                            <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
                            <span>/</span>
                            <span className="text-slate-900 font-semibold">About</span>
                        </nav>

                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold uppercase tracking-wider mb-6">
                            <span>Founded in April 2026 &middot; India 🇮🇳</span>
                        </div>

                        <h1 className="font-serif font-extrabold text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-tight leading-[1.1] mb-6">
                            We believe traveling with friends should be effortless.
                        </h1>

                        <p className="text-slate-600 text-lg sm:text-xl max-w-3xl leading-relaxed mb-8">
                            Every great group trip starts with excitement and often ends with &ldquo;who owes what?&rdquo; and &ldquo;where are the photos?&rdquo;
                            We built WanderWith to replace scattered chats, lost spreadsheets, and split apps with one quiet, beautifully designed workspace.
                        </p>

                        <div className="flex flex-wrap items-center gap-4">
                            <a
                                href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="apple-button inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-slate-800 transition-all active:scale-95 shadow-sm"
                            >
                                <span>Get WanderWith Free</span>
                                <ArrowRight className="w-4 h-4 text-slate-400" />
                            </a>
                            <a
                                href="#team"
                                className="apple-button inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 px-6 py-3 rounded-full text-sm font-semibold transition-all active:scale-95"
                            >
                                <span>Meet the Team</span>
                            </a>
                        </div>
                    </div>
                </section>

                {/* ========================================================================= */}
                {/* 2. WHY WE BUILT WANDERWITH (OUR STORY) */}
                {/* ========================================================================= */}
                <section className="py-20 md:py-28 border-b border-slate-200 bg-slate-50/50">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-center">
                            {/* Photo */}
                            <div className="md:col-span-5 relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 border border-slate-200 shadow-sm">
                                <Image
                                    src="https://images.unsplash.com/photo-1539635278303-d4002c07eae3?q=80&w=2070&auto=format&fit=crop"
                                    alt="Friends traveling together"
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 100vw, 40vw"
                                />
                            </div>

                            {/* Story Text */}
                            <div className="md:col-span-7 space-y-4">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                                    Our Story
                                </span>
                                <h2 className="font-serif font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                                    Why we started WanderWith
                                </h2>
                                <p className="text-slate-600 text-base leading-relaxed">
                                    It started on a reunion trip with six close friends. We quickly realized we were juggling five separate apps just to manage a three-day getaway: WhatsApp for endless debates, Google Sheets for a half-finished schedule, Splitwise for money, Drive for photos, and TripAdvisor for reviews.
                                </p>
                                <p className="text-slate-600 text-base leading-relaxed">
                                    By day two, nobody knew which spreadsheet had the right booking details, important addresses were buried in 800 unread messages, and settling payments after the trip was awkward.
                                </p>
                                <p className="text-slate-600 text-base leading-relaxed">
                                    We asked ourselves: <em>why isn&apos;t there one clean, easy place where a group can plan, split, chat, and keep memories together?</em> That is why we founded WanderWith.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================================= */}
                {/* 3. WHAT WANDERWITH DOES (PRODUCT ESSENTIALS) */}
                {/* ========================================================================= */}
                <section className="py-20 md:py-28 border-b border-slate-200 bg-white">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="max-w-2xl mb-14">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                                What We Do
                            </span>
                            <h2 className="font-serif font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-4">
                                Everything your group needs in one place.
                            </h2>
                            <p className="text-slate-600 text-base">
                                Simple, fast tools designed to get out of your way so you can enjoy the journey.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                            {productHighlights.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.title}
                                        className="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-5 shadow-xs">
                                                <Icon className="w-5 h-5 text-slate-200" />
                                            </div>
                                            <h3 className="font-serif font-bold text-lg text-slate-900 mb-2">
                                                {item.title}
                                            </h3>
                                            <p className="text-slate-600 text-sm leading-relaxed">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* ========================================================================= */}
                {/* 4. MEET THE TEAM */}
                {/* ========================================================================= */}
                <section id="team" className="py-20 md:py-28 border-b border-slate-200 bg-slate-50/50 scroll-mt-24">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="font-serif font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-900 tracking-tight mb-3">
                                Meet the Team
                            </h2>
                            <p className="text-slate-600 text-base sm:text-lg max-w-xl mx-auto">
                                The people building WanderWith.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {team.map((member) => (
                                <div
                                    key={member.name}
                                    className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col items-center text-center"
                                >
                                    {/* Image container (3:4 ratio) */}
                                    <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden mb-5 bg-slate-100 border border-slate-100">
                                        {member.image ? (
                                            <Image
                                                src={member.image}
                                                alt={member.name}
                                                fill
                                                className="object-cover object-top"
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-6">
                                                <Users className="w-10 h-10 text-slate-300 mb-2 stroke-[1.5]" />
                                                <span className="text-xs font-semibold text-slate-500">We&apos;re Growing</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Name & Role */}
                                    <h3 className="font-serif font-bold text-lg text-slate-900 tracking-tight mb-1">
                                        {member.name}
                                    </h3>
                                    <p className="text-sm font-semibold text-blue-600 mb-3">
                                        {member.role}
                                    </p>
                                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-6 flex-1 px-1">
                                        {member.bio}
                                    </p>

                                    {/* LinkedIn */}
                                    <div className="mt-auto pt-2 pb-1">
                                        <a
                                            href={member.linkedin}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`${member.name}'s LinkedIn Profile`}
                                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:opacity-80 transition-opacity"
                                        >
                                            <LinkedInIcon className="w-6 h-6" />
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ========================================================================= */}
                {/* 5. GET IN TOUCH / CONTACT */}
                {/* ========================================================================= */}
                <section className="py-20 md:py-24 bg-white">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="p-8 sm:p-12 rounded-2xl bg-slate-900 text-white text-center">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                                Get In Touch
                            </span>
                            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-white mb-3">
                                Have questions, ideas, or feedback?
                            </h2>
                            <p className="text-slate-300 text-sm sm:text-base mb-8 max-w-md mx-auto leading-relaxed">
                                We personally read and reply to every message from travelers and groups using WanderWith.
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-4">
                                <a
                                    href="mailto:wanderwithplan@gmail.com"
                                    className="apple-button inline-flex items-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-full text-sm font-semibold hover:bg-slate-100 transition-all active:scale-95 shadow-sm"
                                >
                                    <Mail className="w-4 h-4 text-slate-900" />
                                    <span>wanderwithplan@gmail.com</span>
                                </a>
                                <a
                                    href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="apple-button inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-full text-sm font-semibold transition-all active:scale-95"
                                >
                                    <Smartphone className="w-4 h-4 text-slate-300" />
                                    <span>Download App</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}


