import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const footerLinks = {
    product: [
        { name: "Features", href: "/features" },
        { name: "Use Cases", href: "/use-cases" },
        { name: "AI Trip Planner", href: "/ai" },
        { name: "How It Works", href: "/#how-it-works" },
        { name: "Blog & Guides", href: "/blog" },
        { name: "Documentation", href: "/docs" },
    ],
    compare: [
        { name: "All Comparisons", href: "/alternatives" },
        { name: "Trip Planning App", href: "/trip-planning-app" },
        { name: "vs Wanderlog", href: "/alternatives/wanderlog" },
        { name: "vs TripIt", href: "/alternatives/tripit" },
        { name: "vs Google Travel", href: "/alternatives/google-travel" },
        { name: "vs TripAdvisor", href: "/alternatives/tripadvisor" },
    ],
    destinations: [
        { name: "Goa", href: "/destinations/goa" },
        { name: "Manali", href: "/destinations/manali" },
        { name: "Bali", href: "/destinations/bali" },
        { name: "Kerala", href: "/destinations/kerala" },
        { name: "Thailand", href: "/destinations/thailand" },
        { name: "All Destinations", href: "/destinations" },
    ],
    company: [
        { name: "About Us", href: "/about" },
        { name: "What is WanderWith", href: "/what-is-wanderwith" },
        { name: "FAQ", href: "/faq" },
        { name: "Press Kit", href: "/press" },
        { name: "Contact", href: "/contact" },
    ],
};

function LinkColumn({ title, links }: { title: string; links: { name: string; href: string }[] }) {
    return (
        <div>
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-slate-300 mb-4">{title}</h4>
            <ul className="space-y-2.5">
                {links.map((link) => (
                    <li key={link.name}>
                        <Link href={link.href} className="text-sm text-slate-400 hover:text-white transition-colors">
                            {link.name}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function Footer() {
    return (
        <footer className="bg-slate-950 text-slate-400 border-t border-slate-900">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* CTA band */}
                <div className="border-b border-slate-900 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <h3 className="font-serif text-2xl md:text-3xl font-bold text-white tracking-tight mb-1.5">
                            Plan your next trip — free
                        </h3>
                        <p className="text-sm text-slate-400">AI itineraries, group chat, budgets & polls. No ads, ever.</p>
                    </div>
                    <a
                        href="https://play.google.com/store/apps/details?id=com.tejuice.wanderwith"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="apple-button inline-flex items-center gap-2.5 bg-white text-slate-900 px-6 py-3 rounded-full text-sm font-semibold shadow-lg hover:shadow-xl active:scale-95 transition-all whitespace-nowrap"
                    >
                        <Image src="/assets/icons8-google-play-store-100.png" alt="Google Play" width={18} height={18} />
                        Get WanderWith Free
                        <ArrowRight className="w-4 h-4" />
                    </a>
                </div>

                <div className="pt-14 pb-12">
                    {/* Navigation grid */}
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-8 lg:gap-10 pb-14">
                        {/* Brand */}
                        <div className="col-span-2">
                            <Link href="/" className="flex items-center gap-2.5 mb-4 group">
                                <div className="relative w-8 h-8 rounded-xl overflow-hidden shadow-sm">
                                    <Image src="/logo.png" alt="WanderWith" fill className="object-contain" />
                                </div>
                                <span className="text-lg font-bold text-white tracking-tight">WanderWith</span>
                            </Link>
                            <p className="text-sm text-slate-400 leading-relaxed mb-6 max-w-xs">
                                Free AI trip planner and itinerary maker for groups. Plan trips, explore destinations, share travel memories, and track budgets together.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                                    100% Free
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                                    No Ads
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                                    Privacy-First
                                </span>
                            </div>
                        </div>

                        <LinkColumn title="Product" links={footerLinks.product} />
                        <LinkColumn title="Compare" links={footerLinks.compare} />
                        <LinkColumn title="Destinations" links={footerLinks.destinations} />
                        <LinkColumn title="Company" links={footerLinks.company} />
                    </div>

                    {/* Sub-footer bar */}
                    <div className="border-t border-slate-900 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
                        <p>&copy; {new Date().getFullYear()} WanderWith Inc. All rights reserved.</p>
                        <div className="flex items-center gap-5">
                            <Link href="/privacy" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
                            <Link href="/terms" className="hover:text-slate-300 transition-colors">Terms &amp; Conditions</Link>
                            <a href="mailto:wanderwithplan@gmail.com" className="hover:text-slate-300 transition-colors">wanderwithplan@gmail.com</a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
