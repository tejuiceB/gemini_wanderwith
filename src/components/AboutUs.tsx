"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Mail, Sparkles, Heart } from "lucide-react";

export default function AboutUs() {
    return (
        <section className="py-24 md:py-36 bg-slate-50/50 relative overflow-hidden border-t border-slate-200/60">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-center"
                >
                    <div className="md:col-span-5 relative">
                        <div className="relative aspect-[4/5] w-full max-w-md mx-auto overflow-hidden rounded-3xl shadow-2xl ring-1 ring-black/5 bg-slate-100 group">
                            <Image
                                src="https://images.unsplash.com/photo-1539635278303-d4002c07eae3?q=80&w=2070&auto=format&fit=crop"
                                alt="Friends planning a trip together with WanderWith"
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                sizes="(max-width: 768px) 100vw, 40vw"
                            />
                        </div>
                    </div>

                    <div className="md:col-span-7 text-left">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4">
                            <Heart className="w-3.5 h-3.5 text-slate-600" />
                            Our Purpose
                        </div>

                        <h2 className="font-serif font-extrabold text-3xl sm:text-4xl text-slate-900 mb-6 tracking-tight leading-tight">
                            Travel should connect us,<br />
                            <span className="text-slate-600">not overwhelm us with chaos.</span>
                        </h2>

                        <div className="space-y-4 text-base text-slate-600 leading-relaxed mb-8">
                            <p>
                                WanderWith was founded in <strong>April 2026</strong> because planning trips with friends felt messy, scattered across endless WhatsApp chats, lost Google Sheets, and forgotten Splitwise bills.
                            </p>
                            <p>
                                We wanted to create a quiet, beautifully designed space where AI itinerary generation, real-time group chat, voting polls, expense splitting, and shared photo vaults live together in harmony.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <Link
                                href="/about"
                                className="apple-button inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-slate-800 shadow-sm active:scale-95 transition-all"
                            >
                                <span>Read Full Story</span>
                            </Link>
                            <a
                                href="mailto:wanderwithplan@gmail.com"
                                className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:underline"
                            >
                                <Mail className="w-4 h-4 text-slate-600" />
                                <span>wanderwithplan@gmail.com</span>
                            </a>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
