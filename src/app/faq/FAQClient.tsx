"use client";

import { useState } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import { Search, HelpCircle, ChevronDown, X, Mail, Sparkles, CheckCircle2 } from "lucide-react";

export interface FAQCategory {
    title: string;
    description: string;
    questions: { q: string; a: string }[];
}

export default function FAQClient({ categories }: { categories: FAQCategory[] }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [openItem, setOpenItem] = useState<string | null>(null);

    const categoryNames = ["All", ...categories.map((c) => c.title)];

    const toggleItem = (id: string) => {
        setOpenItem(openItem === id ? null : id);
    };

    const filteredCategories = categories
        .map((cat) => {
            if (activeCategory !== "All" && cat.title !== activeCategory) {
                return null;
            }
            const matchingQuestions = cat.questions.filter(
                (q) =>
                    q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    q.a.toLowerCase().includes(searchQuery.toLowerCase())
            );
            if (matchingQuestions.length === 0) return null;
            return {
                ...cat,
                questions: matchingQuestions,
            };
        })
        .filter(Boolean) as FAQCategory[];

    return (
        <main className="min-h-screen bg-slate-50/50">
            {/* Editorial Hero Header */}
            <section className="relative pt-32 pb-16 bg-white border-b border-slate-200/60 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-slate-900/5 rounded-full blur-[140px] pointer-events-none" />

                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <nav aria-label="Breadcrumb" className="mb-6 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
                        <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
                        <span>/</span>
                        <span className="text-slate-900">FAQ</span>
                    </nav>

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
                        <HelpCircle className="w-3.5 h-3.5 text-slate-600" />
                        Help &amp; Knowledge Base
                    </div>

                    <h1 className="font-serif font-extrabold text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-[-0.03em] leading-[1.08] mb-4">
                        Frequently Asked Questions
                    </h1>
                    <p className="text-slate-600 text-base sm:text-lg max-w-xl mx-auto leading-relaxed mb-8">
                        Everything you need to know about AI trip planning, group expense splitting, offline access, and privacy guarantees.
                    </p>

                    {/* Instant Search Bar */}
                    <div className="relative max-w-xl mx-auto">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search questions (e.g. offline, budget, AI, invite, privacy)..."
                            className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all shadow-xs"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* Sticky Category Switcher Bar */}
            <div className="sticky top-16 z-30 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-xs">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav
                        className="flex items-center gap-2 overflow-x-auto py-3 text-xs font-semibold text-slate-600 [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]"
                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                    >
                        {categoryNames.map((cat) => {
                            const isSelected = activeCategory === cat;
                            return (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`whitespace-nowrap px-4 py-2 rounded-full transition-all active:scale-95 ${
                                        isSelected
                                            ? "bg-slate-900 text-white shadow-xs"
                                            : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70"
                                    }`}
                                >
                                    {cat}
                                </button>
                            );
                        })}
                    </nav>
                </div>
            </div>

            {/* FAQ Categories & Questions List */}
            <section className="py-16 md:py-24">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
                    {filteredCategories.length > 0 ? (
                        filteredCategories.map((cat) => (
                            <div key={cat.title} className="scroll-mt-32">
                                <div className="mb-6">
                                    <h2 className="font-serif font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight mb-1">
                                        {cat.title}
                                    </h2>
                                    <p className="text-slate-500 text-xs sm:text-sm">
                                        {cat.description}
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    {cat.questions.map((faq, i) => {
                                        const itemId = `${cat.title}-${i}`;
                                        const isOpen = openItem === itemId;
                                        return (
                                            <div
                                                key={faq.q}
                                                className={`rounded-2xl border transition-all ${
                                                    isOpen
                                                        ? "bg-white border-slate-300 shadow-sm"
                                                        : "bg-white/80 border-slate-200/80 hover:border-slate-300"
                                                }`}
                                            >
                                                <button
                                                    onClick={() => toggleItem(itemId)}
                                                    className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base cursor-pointer"
                                                >
                                                    <span>{faq.q}</span>
                                                    <div className={`p-1 rounded-full bg-slate-100 text-slate-500 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 bg-slate-900 text-white" : ""}`}>
                                                        <ChevronDown className="w-4 h-4" />
                                                    </div>
                                                </button>

                                                {isOpen && (
                                                    <div className="px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100 mt-1">
                                                        {faq.a}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
                            <p className="text-slate-600 font-medium">
                                No questions found matching &ldquo;{searchQuery}&rdquo;.
                            </p>
                            <button
                                onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}
                                className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-full text-xs font-semibold"
                            >
                                Reset Filters
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Need Help Contact CTA Box */}
            <section className="py-16 bg-white border-t border-slate-200/60">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="p-8 sm:p-10 rounded-3xl bg-slate-900 text-white relative overflow-hidden shadow-xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                        <h2 className="font-serif font-extrabold text-2xl sm:text-3xl text-white tracking-tight mb-3">
                            Still have questions?
                        </h2>
                        <p className="text-slate-300 text-sm sm:text-base max-w-md mx-auto mb-6">
                            Can&apos;t find what you&apos;re looking for? Reach out to our support team directly. We answer within 24 hours.
                        </p>
                        <a
                            href="mailto:wanderwithplan@gmail.com"
                            className="apple-button inline-flex items-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-full text-sm font-bold shadow-md hover:bg-slate-100 transition-all active:scale-95"
                        >
                            <Mail className="w-4 h-4 text-indigo-600" />
                            <span>Contact Support</span>
                        </a>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
