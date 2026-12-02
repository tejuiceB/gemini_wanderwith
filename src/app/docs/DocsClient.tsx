"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { Search, ChevronRight, Menu, X, BookOpen, Compass, ArrowLeft, ArrowRight } from "lucide-react";
import { docSections, type DocItem } from "@/lib/docsData";

export default function DocsClient() {
    const [activeItem, setActiveItem] = useState<string>(docSections[0].items[0].id);
    const [searchQuery, setSearchQuery] = useState("");
    const [showSearch, setShowSearch] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    const currentItem = docSections
        .flatMap((s) => s.items)
        .find((item) => item.id === activeItem);

    const tocHeadings = useMemo(() => {
        if (!currentItem) return [];
        const matches = [...currentItem.content.matchAll(/<h3>(.*?)<\/h3>/gi)];
        return matches.map((m) => ({
            id: m[1]
                .replace(/<[^>]*>/g, "")
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, ""),
            text: m[1].replace(/<[^>]*>/g, "").trim(),
        }));
    }, [currentItem]);

    useEffect(() => {
        if (!contentRef.current) return;
        const h3s = contentRef.current.querySelectorAll("h3");
        h3s.forEach((h3) => {
            const id = h3.textContent
                ?.trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "") || "";
            h3.id = id;
        });
    }, [activeItem]);

    const searchResults = useMemo(() => {
        if (!searchQuery.trim()) return [];
        const q = searchQuery.toLowerCase();
        return docSections
            .flatMap((s) => s.items)
            .filter(
                (item) =>
                    item.title.toLowerCase().includes(q) ||
                    item.content.replace(/<[^>]*>/g, "").toLowerCase().includes(q)
            );
    }, [searchQuery]);

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                setShowSearch(true);
                setTimeout(() => searchRef.current?.focus(), 100);
            }
            if (e.key === "Escape") {
                setShowSearch(false);
                setSearchQuery("");
            }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, []);

    const navigateTo = (itemId: string) => {
        setActiveItem(itemId);
        setSidebarOpen(false);
        setShowSearch(false);
        setSearchQuery("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const allItems = docSections.flatMap((s) => s.items);
    const currentIndex = allItems.findIndex((item) => item.id === activeItem);
    const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
    const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

    return (
        <div className="min-h-screen bg-slate-50/50 pt-16">
            {/* Search Modal Overlay */}
            {showSearch && (
                <div
                    className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
                    onClick={() => { setShowSearch(false); setSearchQuery(""); }}
                >
                    <div
                        className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl w-full max-w-xl border border-slate-200 overflow-hidden ring-1 ring-black/5"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
                            <Search className="w-5 h-5 text-slate-400 shrink-0" />
                            <input
                                ref={searchRef}
                                type="text"
                                placeholder="Search documentation (e.g. AI itinerary, splitting, offline)..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="flex-1 text-base outline-none placeholder:text-slate-400 bg-transparent text-slate-900"
                                autoFocus
                            />
                            <kbd className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
                                ESC
                            </kbd>
                        </div>
                        {searchResults.length > 0 && (
                            <div className="max-h-80 overflow-y-auto py-2 divide-y divide-slate-50">
                                {searchResults.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => navigateTo(item.id)}
                                        className="w-full text-left px-5 py-3.5 hover:bg-slate-50 transition-colors"
                                    >
                                        <p className="font-bold text-sm text-slate-900">{item.title}</p>
                                        <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                                            {item.content.replace(/<[^>]*>/g, "").slice(0, 100)}...
                                        </p>
                                    </button>
                                ))}
                            </div>
                        )}
                        {searchQuery && searchResults.length === 0 && (
                            <div className="px-5 py-8 text-center text-slate-500 text-sm">
                                No documentation found for &ldquo;{searchQuery}&rdquo;
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Mobile Sidebar Toggle Button */}
            <button
                className="fixed bottom-6 right-6 z-40 lg:hidden bg-slate-900 text-white p-3.5 rounded-full shadow-xl active:scale-95 transition-all"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle docs navigation"
            >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="max-w-7xl mx-auto flex">
                {/* Left Navigation Sidebar */}
                <aside
                    className={`fixed lg:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto border-r border-slate-200/70 bg-white/90 backdrop-blur-xl transition-transform lg:translate-x-0 ${
                        sidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
                >
                    <div className="p-6">
                        {/* Search Input Trigger */}
                        <button
                            onClick={() => { setShowSearch(true); setTimeout(() => searchRef.current?.focus(), 100); }}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-500 hover:border-slate-300 hover:text-slate-700 transition-all mb-6 shadow-sm"
                        >
                            <Search className="w-3.5 h-3.5" />
                            <span className="flex-1 text-left">Search guides...</span>
                            <kbd className="text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-2xs">
                                ⌘K
                            </kbd>
                        </button>

                        {/* Navigation Categories */}
                        <nav className="space-y-6">
                            {docSections.map((section) => (
                                <div key={section.id}>
                                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2 px-2">
                                        {section.title}
                                    </h3>
                                    <ul className="space-y-1">
                                        {section.items.map((item) => (
                                            <li key={item.id}>
                                                <button
                                                    onClick={() => navigateTo(item.id)}
                                                    className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                                                        activeItem === item.id
                                                            ? "bg-slate-50 text-slate-600 font-bold shadow-2xs"
                                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                                    }`}
                                                >
                                                    {item.title}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </nav>
                    </div>
                </aside>

                {/* Mobile Backdrop */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 z-20 bg-slate-950/40 backdrop-blur-xs lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Main Documentation Article Content */}
                <main className="flex-1 min-w-0 px-5 sm:px-10 lg:px-14 py-10">
                    <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6">
                        <Link href="/" className="hover:text-slate-600 transition-colors">Home</Link>
                        <ChevronRight className="w-3 h-3" />
                        <Link href="/docs" className="hover:text-slate-600 transition-colors">Docs</Link>
                        <ChevronRight className="w-3 h-3" />
                        <span className="text-slate-900">{currentItem?.title}</span>
                    </nav>

                    <h1 className="font-serif font-semibold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-8">
                        {currentItem?.title}
                    </h1>

                    <div
                        ref={contentRef}
                        className="prose prose-slate max-w-none prose-headings:font-serif prose-headings:tracking-tight prose-h3:text-xl prose-h3:font-bold prose-h3:mt-10 prose-h3:mb-4 prose-p:text-slate-600 prose-p:leading-relaxed prose-li:text-slate-600 prose-a:text-slate-600 prose-strong:text-slate-900 [&_.doc-tip]:bg-slate-50/70 [&_.doc-tip]:border-l-4 [&_.doc-tip]:border-slate-600 [&_.doc-tip]:rounded-r-2xl [&_.doc-tip]:p-5 [&_.doc-tip]:my-6 [&_.doc-note]:bg-slate-50/70 [&_.doc-note]:border-l-4 [&_.doc-note]:border-slate-500 [&_.doc-note]:rounded-r-2xl [&_.doc-note]:p-5 [&_.doc-note]:my-6"
                        dangerouslySetInnerHTML={{ __html: currentItem?.content || "" }}
                    />

                    {/* Prev / Next Bottom Pagination Navigation */}
                    <div className="mt-16 pt-8 border-t border-slate-200 flex items-center justify-between gap-4">
                        {prevItem ? (
                            <button
                                onClick={() => navigateTo(prevItem.id)}
                                className="group text-left"
                            >
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Previous
                                </span>
                                <span className="text-sm font-bold text-slate-600 group-hover:underline inline-flex items-center gap-1 mt-0.5">
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    {prevItem.title}
                                </span>
                            </button>
                        ) : <div />}
                        {nextItem ? (
                            <button
                                onClick={() => navigateTo(nextItem.id)}
                                className="group text-right"
                            >
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Next
                                </span>
                                <span className="text-sm font-bold text-slate-600 group-hover:underline inline-flex items-center gap-1 mt-0.5">
                                    {nextItem.title}
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </span>
                            </button>
                        ) : <div />}
                    </div>
                </main>

                {/* Right Table of Contents (Desktop) */}
                <aside className="hidden xl:block w-60 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto py-10 pr-6">
                    {tocHeadings.length > 0 && (
                        <div>
                            <h4 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">
                                On This Page
                            </h4>
                            <ul className="space-y-2 text-xs">
                                {tocHeadings.map((h) => (
                                    <li key={h.id}>
                                        <a
                                            href={`#${h.id}`}
                                            className="text-slate-500 hover:text-slate-600 transition-colors block font-medium leading-relaxed"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                                            }}
                                        >
                                            {h.text}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}
