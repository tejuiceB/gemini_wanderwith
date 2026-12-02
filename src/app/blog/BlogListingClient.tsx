"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { BlogPost, BlogCategory } from "@/lib/blogData";
import CategoryFilter from "@/components/CategoryFilter";
import { ArrowRight, BookOpen, Clock, Calendar, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function BlogListingClient({ posts }: { posts: BlogPost[] }) {
    const [activeCategory, setActiveCategory] = useState<BlogCategory | "All">("All");

    const filteredPosts = activeCategory === "All"
        ? posts
        : posts.filter((p) => p.category === activeCategory);

    const featuredPost = filteredPosts[0];
    const regularPosts = filteredPosts.slice(1);

    return (
        <div className="bg-slate-50/50 pb-24 md:pb-36">
            {/* Editorial Hero Banner */}
            <section className="pt-32 pb-14 border-b border-slate-200/60 bg-white/70 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
                        <BookOpen className="w-3.5 h-3.5" />
                        Travel Intelligence & Guides
                    </div>
                    <h1 className="font-serif font-semibold text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-[-0.03em] leading-[1.08] mb-4">
                        WanderWith Stories & Guides.
                    </h1>
                    <p className="text-slate-600 text-base sm:text-lg md:text-xl max-w-2xl leading-relaxed">
                        Expert itineraries, AI travel planning strategies, and collaborative trip management wisdom.
                    </p>
                </div>
            </section>

            {/* Category Filter Bar */}
            <section className="py-6 border-b border-slate-200/60 bg-white/40 sticky top-16 z-30 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <CategoryFilter activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
                </div>
            </section>

            {/* Featured Post Card */}
            {featuredPost && (
                <section className="py-12 md:py-16">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <Link href={`/blog/${featuredPost.slug}`} className="group block">
                            <div className="p-6 sm:p-8 md:p-10 rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-sm hover:shadow-[0_20px_48px_-12px_rgba(15,23,42,0.1)] transition-all duration-300 grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
                                <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-[380px] rounded-2xl overflow-hidden bg-slate-100 ring-1 ring-black/5">
                                    <Image
                                        src={featuredPost.heroImage}
                                        alt={featuredPost.heroAlt}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                                        priority
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                    />
                                </div>
                                <div className="flex flex-col justify-center">
                                    <div className="flex flex-wrap items-center gap-3 mb-4">
                                        <span className="bg-slate-50 border border-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                            {featuredPost.category}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {new Date(featuredPost.publishedDate).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "numeric",
                                                year: "numeric",
                                            })}
                                        </span>
                                        <span className="text-slate-300">•</span>
                                        <span className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                                            <Clock className="w-3.5 h-3.5" />
                                            {featuredPost.readTime}
                                        </span>
                                    </div>
                                    <h2 className="font-serif font-semibold text-2xl sm:text-3xl md:text-4xl text-slate-900 group-hover:text-slate-600 transition-colors tracking-tight leading-[1.15] mb-4">
                                        {featuredPost.title}
                                    </h2>
                                    <p className="text-slate-600 text-base leading-relaxed mb-6">
                                        {featuredPost.description}
                                    </p>
                                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xs">
                                                W
                                            </div>
                                            <span className="text-xs font-bold text-slate-800">
                                                {featuredPost.author}
                                            </span>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 group-hover:translate-x-1 transition-transform">
                                            Read Article <ArrowRight className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </div>
                </section>
            )}

            {/* Regular Posts Grid */}
            {regularPosts.length > 0 && (
                <section className="py-8">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                            {regularPosts.map((post) => (
                                <Link
                                    key={post.slug}
                                    href={`/blog/${post.slug}`}
                                    className="group block p-5 sm:p-6 rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-sm hover:shadow-[0_16px_36px_-12px_rgba(15,23,42,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 mb-5 ring-1 ring-black/5">
                                            <Image
                                                src={post.heroImage}
                                                alt={post.heroAlt}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                sizes="(max-width: 768px) 100vw, 33vw"
                                            />
                                        </div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="bg-slate-100 text-slate-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                                {post.category}
                                            </span>
                                            <span className="text-slate-300">•</span>
                                            <span className="text-xs text-slate-500 font-medium">
                                                {post.readTime}
                                            </span>
                                        </div>
                                        <h3 className="font-serif font-bold text-lg sm:text-xl text-slate-900 group-hover:text-slate-600 transition-colors tracking-tight leading-snug mb-2.5 line-clamp-2">
                                            {post.title}
                                        </h3>
                                        <p className="text-slate-600 text-sm leading-relaxed line-clamp-3 mb-5">
                                            {post.description}
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                                        <span>
                                            {new Date(post.publishedDate).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "numeric",
                                            })}
                                        </span>
                                        <span className="font-semibold text-slate-600 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                                            Read <ArrowRight className="w-3 h-3" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}
