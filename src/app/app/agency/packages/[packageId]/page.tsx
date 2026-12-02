"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, Users, Share2 } from "lucide-react";
import { api, type AgencyPackage } from "@/lib/api/client";
import { env } from "@/lib/env";

export default function PackageDetailPage() {
  const params = useParams();
  const packageId = params.packageId as string;
  const [pkg, setPkg] = useState<AgencyPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getPackage(packageId).then((p) => { setPkg(p); setLoading(false); }).catch((e) => { setError(e.message); setLoading(false); });
  }, [packageId]);

  if (loading) return <div className="max-w-5xl mx-auto px-6 py-8 animate-pulse"><div className="h-56 bg-slate-100 rounded-2xl mb-6" /><div className="h-8 bg-slate-100 rounded w-1/3 mb-4" /><div className="h-4 bg-slate-100 rounded w-1/2" /></div>;
  if (error || !pkg) return <div className="text-center py-16"><p className="text-sm text-slate-500">{error || "Package not found"}</p><Link href="/app/agency" className="text-sm text-blue-600 mt-2 inline-block">Back to Dashboard</Link></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      {/* Back */}
      <Link href="/app/agency" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft size={16} /> Back to Packages
      </Link>

      {/* Cover */}
      <div className="h-56 lg:h-64 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-100 mb-6 overflow-hidden">
        {pkg.coverImageUrl && <img src={env.resolveMediaUrl(pkg.coverImageUrl)} alt={pkg.title} className="w-full h-full object-cover" />}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-serif tracking-tight">{pkg.title}</h1>
            {pkg.route && <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5"><MapPin size={14} /> {pkg.route}</p>}
          </div>

          {/* Meta badges */}
          <div className="flex flex-wrap gap-2">
            {pkg.duration && <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-medium text-slate-700"><Calendar size={12} className="inline mr-1" />{pkg.duration}</span>}
            {pkg.category && <span className="px-3 py-1.5 rounded-lg bg-blue-50 text-xs font-medium text-blue-700">{pkg.category}</span>}
            {pkg.difficulty && <span className="px-3 py-1.5 rounded-lg bg-amber-50 text-xs font-medium text-amber-700">{pkg.difficulty}</span>}
          </div>

          {/* Inclusions */}
          {pkg.inclusions && pkg.inclusions.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Inclusions</h3>
              <div className="flex flex-wrap gap-2">
                {pkg.inclusions.map((inc) => (
                  <span key={inc} className="px-3 py-1.5 rounded-lg bg-green-50 text-xs font-medium text-green-700">{inc}</span>
                ))}
              </div>
            </div>
          )}

          {/* Exclusions */}
          {pkg.exclusions && pkg.exclusions.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Exclusions</h3>
              <div className="flex flex-wrap gap-2">
                {pkg.exclusions.map((exc) => (
                  <span key={exc} className="px-3 py-1.5 rounded-lg bg-red-50 text-xs font-medium text-red-700">{exc}</span>
                ))}
              </div>
            </div>
          )}

          {/* Departure Batches */}
          {pkg.batches && pkg.batches.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Departure Batches</h3>
              <div className="space-y-2">
                {pkg.batches.map((batch, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200/80">
                    <Calendar size={18} className="text-slate-400" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">
                        {new Date(batch.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} – {new Date(batch.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </p>
                      <p className="text-xs text-slate-500"><Users size={12} className="inline mr-1" />{batch.booked}/{batch.seats} seats</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      batch.booked >= batch.seats ? "bg-red-50 text-red-700" : batch.booked >= batch.seats * 0.8 ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"
                    }`}>
                      {batch.booked >= batch.seats ? "Full" : `${batch.seats - batch.booked} left`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Pricing card */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs sticky top-24">
            <p className="text-xs text-slate-500 font-medium">Starting from</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{pkg.currency} {pkg.price?.toLocaleString()}</p>
            <p className="text-xs text-slate-500 mt-1">per person</p>

            <button className="w-full mt-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.98] transition-all shadow-xs">
              Book Now
            </button>

            <button className="w-full mt-2 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors">
              <Share2 size={14} /> Share Package
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
