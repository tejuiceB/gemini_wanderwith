"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Menu,
    X,
    ArrowRight,
    ChevronDown,
    Route,
    GitCompare,
    BookOpen,
    FileText,
    HelpCircle,
    Info,
    Compass,
    Newspaper,
    Mail,
    Sparkles,
    MapPin,
} from "lucide-react";

// Primary pages surfaced directly in the header.
const directLinks = [
    { name: "Features", href: "/features" },
    { name: "Blog", href: "/blog" },
];

type NavItem = { name: string; href: string; desc: string; icon: React.ElementType };
type NavGroup = { label: string; cols: 1 | 2; items: NavItem[] };

const navGroups: NavGroup[] = [
    {
        label: "Compare",
        cols: 1,
        items: [
            { name: "Trip Planning App", href: "/trip-planning-app", desc: "Why WanderWith wins", icon: Route },
            { name: "vs Wanderlog", href: "/alternatives/wanderlog", desc: "Free Wanderlog alternative", icon: GitCompare },
            { name: "vs TripIt", href: "/alternatives/tripit", desc: "Beyond business travel", icon: GitCompare },
            { name: "vs Google Travel", href: "/alternatives/google-travel", desc: "Collaborative planning", icon: GitCompare },
            { name: "vs TripAdvisor", href: "/alternatives/tripadvisor", desc: "Plan, don't just browse", icon: GitCompare },
        ],
    },
    {
        label: "Resources",
        cols: 2,
        items: [
            { name: "AI Planner", href: "/ai", desc: "AI-powered trip schedules", icon: Sparkles },
            { name: "Destinations", href: "/destinations", desc: "Top group travel guides", icon: MapPin },
            { name: "Documentation", href: "/docs", desc: "How to use every feature", icon: FileText },
            { name: "Use Cases", href: "/use-cases", desc: "Friends, couples & agencies", icon: Compass },
            { name: "FAQ", href: "/faq", desc: "Common questions answered", icon: HelpCircle },
            { name: "What is WanderWith", href: "/what-is-wanderwith", desc: "The full overview", icon: Info },
            { name: "Contact", href: "/contact", desc: "Get in touch with us", icon: Mail },
            { name: "Press Kit", href: "/press", desc: "Brand assets & media", icon: Newspaper },
        ],
    },
];

export default function Header() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [openGroup, setOpenGroup] = useState<string | null>(null);
    const [mobileGroup, setMobileGroup] = useState<string | null>(null);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 12);
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileMenuOpen]);

    useEffect(() => {
        const resetTimer = window.setTimeout(() => {
            setMobileMenuOpen(false);
            setOpenGroup(null);
        }, 0);
        if (typeof window !== "undefined" && !window.location.hash) {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
        return () => window.clearTimeout(resetTimer);
    }, [pathname]);

    const handleEnter = (label: string) => {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        setOpenGroup(label);
    };
    const handleLeave = () => {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setOpenGroup(null), 120);
    };

    const linkBase = "px-3.5 py-2 text-[14px] font-medium rounded-lg transition-all duration-150";
    const isGroupActive = (group: NavGroup) => group.items.some((i) => i.href === pathname);

    return (
        <>
            <header
                className={`fixed top-0 left-0 w-full z-[9999] transition-all duration-300 ${
                    scrolled || mobileMenuOpen
                        ? "bg-white border-b border-slate-200/80 shadow-xs"
                        : "bg-white/70 backdrop-blur-md border-b border-transparent"
                }`}
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    {/* Brand */}
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 shrink-0 group transition-transform active:scale-95 z-[10000]"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        <div className="relative w-8 h-8 rounded-xl overflow-hidden shadow-xs">
                            <Image src="/logo.png" alt="WanderWith" fill className="object-contain" priority />
                        </div>
                        <span className="text-[17px] font-extrabold tracking-tight text-slate-900">
                            WanderWith
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-1">
                        {directLinks.map((link) => {
                            const active = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`${linkBase} ${
                                        active
                                            ? "text-slate-900 font-semibold bg-slate-100"
                                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                                    }`}
                                >
                                    {link.name}
                                </Link>
                            );
                        })}

                        {navGroups.map((group) => (
                            <div
                                key={group.label}
                                className="relative"
                                onMouseEnter={() => handleEnter(group.label)}
                                onMouseLeave={handleLeave}
                            >
                                <button
                                    onClick={() => setOpenGroup((cur) => (cur === group.label ? null : group.label))}
                                    aria-expanded={openGroup === group.label}
                                    className={`inline-flex items-center gap-1 ${linkBase} ${
                                        openGroup === group.label || isGroupActive(group)
                                            ? "text-slate-900 font-semibold bg-slate-100"
                                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                                    }`}
                                >
                                    {group.label}
                                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openGroup === group.label ? "rotate-180" : ""}`} />
                                </button>

                                <AnimatePresence>
                                    {openGroup === group.label && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 6, scale: 0.98 }}
                                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                            style={{ transformOrigin: "top right" }}
                                            className={`absolute top-full right-0 mt-2 ${group.cols === 2 ? "w-[540px]" : "w-[300px]"}`}
                                        >
                                            <div className="bg-white rounded-2xl p-2 border border-slate-200/80 shadow-[0_24px_56px_-16px_rgba(15,23,42,0.28)] ring-1 ring-black/[0.02]">
                                                <div className={group.cols === 2 ? "grid grid-cols-2 gap-1" : ""}>
                                                    {group.items.map((item) => {
                                                        const Icon = item.icon;
                                                        const active = pathname === item.href;
                                                        return (
                                                            <Link
                                                                key={item.href}
                                                                href={item.href}
                                                                className={`flex items-start gap-3 p-3 rounded-xl transition-colors group/item ${active ? "bg-slate-100" : "hover:bg-slate-50"}`}
                                                            >
                                                                <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 text-slate-700 shrink-0 group-hover/item:bg-slate-900 group-hover/item:text-white transition-colors">
                                                                    <Icon className="w-[18px] h-[18px]" />
                                                                </span>
                                                                <span className="min-w-0">
                                                                    <span className="block text-[13.5px] font-semibold text-slate-900">{item.name}</span>
                                                                    <span className="block text-[12px] text-slate-500 leading-snug">{item.desc}</span>
                                                                </span>
                                                            </Link>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}

                        {/* Last Option in Header: About */}
                        <Link
                            href="/about"
                            className={`${linkBase} ${
                                pathname === "/about"
                                    ? "text-slate-900 font-semibold bg-slate-100"
                                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                            }`}
                        >
                            About
                        </Link>
                    </nav>

                    {/* Right Desktop CTA */}
                    <div className="hidden md:flex items-center gap-3">
                        <Link
                            href="/signin"
                            className="apple-button inline-flex items-center gap-1.5 text-slate-700 px-4 py-2 rounded-full text-[13.5px] font-semibold hover:bg-slate-100 transition-all"
                        >
                            Sign In
                        </Link>
                        <Link
                            href="/signup"
                            className="apple-button inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-full text-[13.5px] font-semibold hover:bg-slate-800 shadow-xs active:scale-95 transition-all"
                        >
                            <span>Get Started</span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    {/* Mobile toggle button */}
                    <button
                        className="md:hidden p-2 -mr-1 text-slate-900 rounded-xl hover:bg-slate-100 active:scale-90 transition-all z-[10000]"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label="Toggle menu"
                    >
                        {mobileMenuOpen ? <X size={24} className="text-slate-900" /> : <Menu size={24} className="text-slate-900" />}
                    </button>
                </div>
            </header>

            {/* Mobile Sheet Overlay - Fixed z-[9990] High Priority Full Viewport Overlay */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="fixed inset-0 top-16 z-[9990] bg-white lg:hidden px-5 py-6 flex flex-col justify-between overflow-y-auto"
                        style={{ height: "calc(100vh - 4rem)" }}
                    >
                        <nav className="flex flex-col gap-1 pb-6">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-4 mb-2">
                                Navigation
                            </span>

                            {directLinks.map((link) => {
                                const active = pathname === link.href;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-base font-bold transition-colors ${
                                            active
                                                ? "bg-slate-900 text-white"
                                                : "text-slate-900 bg-slate-50 hover:bg-slate-100"
                                        }`}
                                    >
                                        <span>{link.name}</span>
                                        <ArrowRight size={18} className={active ? "text-white" : "text-slate-400"} />
                                    </Link>
                                );
                            })}

                            <div className="my-2 border-t border-slate-100" />

                            {navGroups.map((group) => (
                                <div key={group.label} className="mb-1">
                                    <button
                                        onClick={() => setMobileGroup((cur) => (cur === group.label ? null : group.label))}
                                        className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-base font-bold text-slate-900 bg-slate-50 hover:bg-slate-100 transition-colors"
                                    >
                                        <span>{group.label}</span>
                                        <ChevronDown
                                            className={`w-5 h-5 text-slate-500 transition-transform duration-200 ${
                                                mobileGroup === group.label ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>

                                    <AnimatePresence>
                                        {mobileGroup === group.label && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.2 }}
                                                className="overflow-hidden pl-2 pr-1 pt-1.5 space-y-1"
                                            >
                                                {group.items.map((item) => {
                                                    const Icon = item.icon;
                                                    const active = pathname === item.href;
                                                    return (
                                                        <Link
                                                            key={item.href}
                                                            href={item.href}
                                                            onClick={() => setMobileMenuOpen(false)}
                                                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                                                                active
                                                                    ? "bg-slate-200 text-slate-900"
                                                                    : "text-slate-700 bg-white hover:bg-slate-100 border border-slate-100"
                                                            }`}
                                                        >
                                                            <Icon className="w-4 h-4 text-slate-700 shrink-0" />
                                                            <span>{item.name}</span>
                                                        </Link>
                                                    );
                                                })}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}

                            <div className="my-2 border-t border-slate-100" />

                            {/* Last Option in Mobile Sheet: About */}
                            <Link
                                href="/about"
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-base font-bold transition-colors ${
                                    pathname === "/about"
                                        ? "bg-slate-900 text-white"
                                        : "text-slate-900 bg-slate-50 hover:bg-slate-100"
                                }`}
                            >
                                <span>About</span>
                                <ArrowRight size={18} className={pathname === "/about" ? "text-white" : "text-slate-400"} />
                            </Link>
                        </nav>

                        {/* Footer CTA in Mobile Sheet */}
                        <div className="pt-4 pb-12 border-t border-slate-100 flex flex-col gap-2.5 shrink-0 bg-white">
                            <Link
                                href="/signup"
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full inline-flex items-center justify-center gap-2.5 bg-slate-900 text-white px-6 py-3.5 rounded-full text-base font-bold shadow-md active:scale-95 transition-all"
                            >
                                Get Started
                                <ArrowRight size={18} />
                            </Link>
                            <Link
                                href="/signin"
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full inline-flex items-center justify-center gap-2.5 text-slate-700 px-6 py-3 rounded-full text-base font-semibold border border-slate-200 hover:bg-slate-50 transition-all"
                            >
                                Sign In
                            </Link>
                            <p className="text-center text-xs font-semibold text-slate-400">
                                Free &bull; No credit card required
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
