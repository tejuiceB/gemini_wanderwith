"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle, Search, X } from "lucide-react";
import { faqs, type HomeFaq } from "@/lib/homeFaqData";

function FAQItem({ faq, index }: { faq: HomeFaq; index: number }) {
    const [open, setOpen] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.03, type: "spring", stiffness: 120, damping: 20 }}
            className={`border-b border-slate-200/60 last:border-b-0 transition-colors ${
                open ? "bg-slate-50/20" : ""
            }`}
        >
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between py-5 px-4 text-left group cursor-pointer"
                aria-expanded={open}
            >
                <span className="text-[15px] sm:text-base font-semibold text-slate-900 pr-6 group-hover:text-slate-600 transition-colors">
                    {faq.q}
                </span>
                <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center bg-slate-100/80 group-hover:bg-slate-100 transition-colors shrink-0 ${
                        open ? "bg-slate-100 text-slate-600" : "text-slate-500"
                    }`}
                >
                    <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${
                            open ? "rotate-180 text-slate-600" : ""
                        }`}
                    />
                </div>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 25 }}
                        className="overflow-hidden"
                    >
                        <p className="px-4 pb-5 text-slate-600 text-sm sm:text-[15px] leading-relaxed pr-8">
                            {faq.a}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default function HomeFAQ() {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredFaqs = faqs.filter(
        (f) =>
            f.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.a.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <section className="relative bg-white py-24 md:py-36 overflow-hidden">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    className="text-center mb-12"
                >
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4 border border-slate-200/80">
                        <HelpCircle className="w-3.5 h-3.5 text-slate-600" />
                        Clear Answers
                    </div>
                    <h2 className="font-serif font-semibold text-3xl sm:text-4xl md:text-5xl text-slate-900 tracking-[-0.025em] mb-4">
                        Frequently asked questions.
                    </h2>
                    <p className="text-slate-600 text-base sm:text-lg">
                        Everything you need to know about planning trips with WanderWith.
                    </p>
                </motion.div>

                {/* Instant Search Bar */}
                <div className="relative mb-8">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search answers (e.g. offline, budget, AI, agencies)..."
                        className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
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

                {/* FAQ Accordion Card */}
                <div className="rounded-3xl border border-slate-200/70 bg-white/80 backdrop-blur-xl shadow-sm overflow-hidden divide-y divide-slate-100">
                    {filteredFaqs.length > 0 ? (
                        filteredFaqs.map((faq, i) => (
                            <FAQItem key={faq.q} faq={faq} index={i} />
                        ))
                    ) : (
                        <div className="p-8 text-center text-slate-500 text-sm">
                            No questions found matching &ldquo;{searchQuery}&rdquo;.
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
