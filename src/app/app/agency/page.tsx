"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Package, TrendingUp, Calendar, Users } from "lucide-react";
import { api, type AgencyPackage } from "@/lib/api/client";

export default function AgencyDashboardPage() {
  const [packages, setPackages] = useState<AgencyPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getAgencyPackages()
      .then((p) => setPackages(Array.isArray(p) ? p : []))
      .catch((e) => setError(e instanceof Error ? e.message : "Couldn't load packages"))
      .finally(() => setLoading(false));
  }, []);

  const activePackages = packages.filter((p) => p.isPublic);
  const totalBookings = packages.reduce((sum, p) => sum + (p.batches?.reduce((s, b) => s + b.booked, 0) || 0), 0);
  const upcomingDepartures = packages.flatMap((p) => (p.batches || []).filter((b) => new Date(b.startDate) > new Date()));
  const revenue = packages.reduce(
    (sum, p) => sum + (p.batches?.reduce((s, b) => s + b.booked * (p.price || 0), 0) || 0),
    0,
  );
  const currency = packages.find((p) => p.currency)?.currency || "INR";
  const nextDeparture = upcomingDepartures
    .map((b) => new Date(b.startDate).getTime())
    .sort((a, b) => a - b)[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Agency Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your tour packages and bookings</p>
        </div>
        <Link
          href="/app/agency/packages/create"
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-800 active:scale-[0.97] transition-all shadow-xs"
        >
          <Plus size={16} />
          New Package
        </Link>
      </div>

      {error && (
        <p className="mb-6 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>
      )}

      {/* Stats — all derived from real package data, no projections */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Package, label: "Active Packages", value: String(activePackages.length), sub: `${packages.length} total`, color: "bg-blue-50 text-blue-600" },
          { icon: Users, label: "Total Bookings", value: String(totalBookings), sub: "across all batches", color: "bg-green-50 text-green-600" },
          {
            icon: Calendar, label: "Upcoming Departures", value: String(upcomingDepartures.length),
            sub: nextDeparture ? `Next ${new Date(nextDeparture).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : "None scheduled",
            color: "bg-amber-50 text-amber-600",
          },
          {
            icon: TrendingUp, label: "Booked Value",
            value: revenue > 0 ? `${currency} ${revenue.toLocaleString()}` : `${currency} 0`,
            sub: "from confirmed bookings", color: "bg-purple-50 text-purple-600",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <Icon size={20} />
                </div>
                <span className="text-xs font-medium text-slate-500">{stat.label}</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{loading ? "—" : stat.value}</p>
              <p className="text-xs text-slate-500 font-medium mt-1">{stat.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Active Packages Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden mb-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Active Packages</h3>
          <Link href="/app/agency/packages" className="text-sm font-medium text-blue-600 hover:text-blue-700">View All →</Link>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">{[1,2,3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />)}</div>
        ) : packages.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3"><Package size={24} className="text-slate-400" /></div>
            <p className="text-sm font-medium text-slate-900 mb-1">No packages yet</p>
            <p className="text-xs text-slate-500 mb-4">Create your first tour package to start receiving bookings.</p>
            <Link href="/app/agency/packages/create" className="text-sm font-medium text-blue-600">Create Package →</Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {packages.slice(0, 5).map((pkg) => (
              <Link key={pkg.id} href={`/app/agency/packages/${pkg.id}`} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-slate-100 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{pkg.title}</p>
                  <p className="text-xs text-slate-500">{pkg.route || pkg.category} · {pkg.duration}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-slate-900">{pkg.currency} {pkg.price?.toLocaleString()}</p>
                  <p className="text-xs text-slate-500">{pkg.batches?.length || 0} batches</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Departures */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Upcoming Departures</h3>
        </div>
        {upcomingDepartures.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No upcoming departures scheduled.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {upcomingDepartures.slice(0, 5).map((batch, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4">
                <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                  <Calendar size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    {new Date(batch.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} – {new Date(batch.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                  <p className="text-xs text-slate-500">{batch.booked}/{batch.seats} seats booked</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                  batch.booked >= batch.seats * 0.9 ? "bg-red-50 text-red-700" : batch.booked >= batch.seats * 0.5 ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"
                }`}>
                  {batch.booked >= batch.seats ? "Full" : batch.booked >= batch.seats * 0.9 ? "Almost Full" : "Open"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
