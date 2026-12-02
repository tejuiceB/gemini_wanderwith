"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Compass, MapPin } from "lucide-react";

const places = [
    { name: "Paris", country: "France", img: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=500&h=650&fit=crop" },
    { name: "Bali", country: "Indonesia", img: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=500&h=650&fit=crop" },
    { name: "Kyoto", country: "Japan", img: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=500&h=650&fit=crop" },
    { name: "Santorini", country: "Greece", img: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=500&h=650&fit=crop" },
    { name: "Jaipur", country: "India", img: "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=500&h=650&fit=crop" },
    { name: "New York", country: "USA", img: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=500&h=650&fit=crop" },
    { name: "Machu Picchu", country: "Peru", img: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=500&h=650&fit=crop" },
    { name: "Dubai", country: "UAE", img: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=500&h=650&fit=crop" },
    { name: "Manali", country: "India", img: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=500&h=650&fit=crop" },
    { name: "Rome", country: "Italy", img: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=500&h=650&fit=crop" },
    { name: "Cape Town", country: "South Africa", img: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=500&h=650&fit=crop" },
    { name: "London", country: "England", img: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=500&h=650&fit=crop" },
    { name: "Goa", country: "India", img: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=500&h=650&fit=crop" },
    { name: "Bangkok", country: "Thailand", img: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=500&h=650&fit=crop" },
    { name: "Maldives", country: "Maldives", img: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=500&h=650&fit=crop" },
    { name: "Istanbul", country: "Turkey", img: "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=500&h=650&fit=crop" },
];

const row1 = places.slice(0, 8);
const row2 = places.slice(8, 16);

function PlaceCard({ place }: { place: (typeof places)[number] }) {
    return (
        <div className="relative flex-shrink-0 w-[210px] sm:w-[240px] md:w-[260px] aspect-[3/4] rounded-3xl overflow-hidden group shadow-md hover:shadow-xl transition-all duration-500 hover:-translate-y-1 ring-1 ring-black/5">
            <Image
                src={place.img}
                alt={place.name}
                fill
                sizes="(max-width: 768px) 210px, 260px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Cinematic Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-90 group-hover:opacity-95 transition-opacity" />

            {/* Bottom Glass Tag */}
            <div className="absolute bottom-3 left-3 right-3 p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 text-white">
                <div className="flex items-center gap-1 text-white/80 text-xs mb-0.5 font-medium">
                    <MapPin className="w-3 h-3 text-slate-300" />
                    <span>{place.country}</span>
                </div>
                <p className="text-white font-bold text-base tracking-tight">{place.name}</p>
            </div>
        </div>
    );
}

export default function Places() {
    return (
        <section className="relative bg-slate-50/50 py-24 md:py-32 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-14 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                >
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4 border border-slate-200/80">
                        <Compass className="w-3.5 h-3.5 text-slate-600" />
                        Endless Inspiration
                    </div>
                    <h2 className="font-serif font-semibold text-3xl sm:text-4xl md:text-5xl text-slate-900 tracking-[-0.025em] mb-4">
                        Popular destinations worldwide.
                    </h2>
                    <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
                        From bustling metropolis skylines to serene alpine lakes. Generate curated itineraries for any city in seconds.
                    </p>
                </motion.div>
            </div>

            {/* Left & Right Edge Blur Masks */}
            <div className="relative">
                <div className="absolute left-0 inset-y-0 w-16 sm:w-28 md:w-40 bg-gradient-to-r from-slate-50 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 inset-y-0 w-16 sm:w-28 md:w-40 bg-gradient-to-l from-slate-50 to-transparent z-10 pointer-events-none" />

                {/* Row 1 - Left Marquee */}
                <div className="flex gap-5 animate-scroll-left mb-6">
                    {row1.map((place, i) => (
                        <PlaceCard key={`r1-${i}`} place={place} />
                    ))}
                    {row1.map((place, i) => (
                        <div key={`r1-dup-${i}`} aria-hidden="true">
                            <PlaceCard place={place} />
                        </div>
                    ))}
                </div>

                {/* Row 2 - Right Marquee */}
                <div className="flex gap-5 animate-scroll-right">
                    {row2.map((place, i) => (
                        <PlaceCard key={`r2-${i}`} place={place} />
                    ))}
                    {row2.map((place, i) => (
                        <div key={`r2-dup-${i}`} aria-hidden="true">
                            <PlaceCard place={place} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
