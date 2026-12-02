"use client";

import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, CalendarClock, CheckCircle2,
  Clock3, Headphones, MapPin, MessageSquare, Mic, ShieldCheck, Sparkles,
  Users, WalletCards,
} from "lucide-react";
import { formatTime } from "@/lib/operations-demo";
import { useOperationsState } from "@/hooks/useOperationsState";

const QUICK_LINKS = [
  { href: "/app/inbox", label: "CRM inbox", detail: "Review enquiries and reply drafts", icon: MessageSquare },
  { href: "/app/groups", label: "Trips & groups", detail: "Rosters, pickup times and broadcasts", icon: Users },
  { href: "/app/bookings", label: "Bookings & vendors", detail: "Reservations, payments and suppliers", icon: WalletCards },
  { href: "/app/activity", label: "Approval & audit hub", detail: "Review actions and audit history", icon: ShieldCheck },
];

export default function HomePage() {
  const { state, error } = useOperationsState();

  const pending = state?.actions.filter((action) => action.status === "pending") || [];
  const latestAudit = state?.audit.slice(0, 4) || [];
  const activeTrips = state?.trips.filter((trip) => trip.status !== "In progress") || [];
  const pendingLeads = state?.leads.filter((lead) => lead.status === "Pending") || [];

  return (
    <div className="min-h-screen bg-[#f5f7fb] pb-28 lg:pb-10">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">WanderWith AI · Agency workspace</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Command dashboard</h1>
            <p className="mt-1 text-sm text-slate-600">A clear view of your leads, groups, bookings and approvals.</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Local demo · sample data
          </div>
        </header>

        {error && <div role="alert" className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}

        <section className="relative overflow-hidden rounded-[2rem] bg-[#101827] p-6 text-white shadow-xl shadow-slate-900/10 sm:p-9 lg:p-11">
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-36 right-1/4 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-cyan-100">
                <Sparkles size={14} /> Conversation → verified operations
              </div>
              <h2 className="mt-5 max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Your travel operations, <span className="text-cyan-300">one conversation away.</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                Speak naturally in English, Hindi or Hinglish. Mochi stages the right CRM and trip actions, checks the details, then waits for your approval.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/app/ai?demo=dual" className="inline-flex items-center gap-2 rounded-full bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200">
                  <Mic size={17} /> Try the voice workflow <ArrowRight size={15} />
                </Link>
                <Link href="/app/activity" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                  Review approvals <ShieldCheck size={16} />
                </Link>
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-200">Flagship demo command</p>
                  <p className="mt-2 text-sm leading-6 text-white">“Goa pending enquiries ko follow-up bhejo, aur kal ke Manali group ka pickup 6 AM kar do.”</p>
                </div>
                <div className="hidden h-12 w-12 shrink-0 place-items-center rounded-2xl bg-cyan-300 text-slate-950 sm:grid"><Headphones size={22} /></div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2">
                <MiniStep number="01" label="Understand" />
                <MiniStep number="02" label="Stage safely" />
                <MiniStep number="03" label="Approve & run" />
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-300">
                <ShieldCheck size={14} className="text-emerald-300" />
                No messages or bookings are sent without your approval.
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Agency performance snapshot" className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Active trips" value="14" sub="Illustrative agency snapshot" icon={MapPin} tone="blue" />
          <MetricCard label="Open enquiries" value="28" sub={`${pendingLeads.length} sample leads in this demo`} icon={MessageSquare} tone="violet" />
          <MetricCard label="Booking volume" value="₹4.2L" sub="Illustrative pipeline value" icon={WalletCards} tone="emerald" />
          <MetricCard label="Pending approvals" value={String(pending.length)} sub="Review before any action runs" icon={Clock3} tone="amber" />
        </section>

        <div className="mt-6 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Human in the loop</p>
                <h2 className="mt-1 text-lg font-bold text-slate-950">Needs your approval</h2>
              </div>
              <Link href="/app/activity" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-800 hover:text-blue-950">Open hub <ArrowUpRight size={15} /></Link>
            </div>
            {pending.length ? (
              <div className="space-y-3">
                {pending.slice(0, 3).map((action) => (
                  <div key={action.id} className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-amber-800"><ShieldCheck size={18} /></span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{action.title}</p>
                        <p className="mt-1 text-xs leading-5 text-slate-600">{action.description}</p>
                      </div>
                    </div>
                    <Link href="/app/activity" className="shrink-0 rounded-full bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800">Review action</Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-8 text-center">
                <CheckCircle2 className="mx-auto text-emerald-600" size={24} />
                <p className="mt-2 text-sm font-semibold text-slate-800">You’re all caught up</p>
                <p className="mt-1 text-xs text-slate-500">New agent actions will appear here for review.</p>
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Quick access</p>
                <h2 className="mt-1 text-lg font-bold text-slate-950">Operations workspace</h2>
              </div>
              <BadgeCheck size={19} className="text-emerald-600" />
            </div>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
              {QUICK_LINKS.map(({ href, label, detail, icon: Icon }) => (
                <Link key={href} href={href} className="group flex items-center gap-3 rounded-2xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50/60">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700 group-hover:bg-white group-hover:text-blue-800"><Icon size={18} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-900">{label}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{detail}</span>
                  </span>
                  <ArrowRight size={15} className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-700" />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Group coordination</p>
                <h2 className="mt-1 text-lg font-bold text-slate-950">Upcoming trips</h2>
              </div>
              <Link href="/app/groups" className="text-sm font-semibold text-blue-800 hover:text-blue-950">View groups</Link>
            </div>
            <div className="space-y-2">
              {activeTrips.slice(0, 3).map((trip) => (
                <div key={trip.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-blue-800"><MapPin size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{trip.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{trip.confirmedCount} confirmed · pickup {formatTime(trip.pickupTime)}</p>
                  </div>
                  <span className="hidden items-center gap-1 text-xs text-slate-500 sm:inline-flex"><CalendarClock size={13} /> {new Date(`${trip.departureDate}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Workflow visibility</p>
                <h2 className="mt-1 text-lg font-bold text-slate-950">Recent activity</h2>
              </div>
              <Link href="/app/activity" aria-label="View all activity" className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-800"><ArrowUpRight size={16} /></Link>
            </div>
            <div className="space-y-3">
              {latestAudit.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.result === "success" ? "bg-emerald-500" : item.result === "warning" ? "bg-amber-500" : "bg-blue-500"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-5 text-slate-800">{item.event}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{item.actor} · {new Date(item.at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</p>
                  </div>
                </div>
              ))}
              {!latestAudit.length && <p className="text-sm text-slate-500">Activity will appear when you stage a workflow.</p>}
            </div>
          </section>
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
          <ShieldCheck size={14} /> Local demo mode · Actions are simulated and stay in this browser
        </p>
      </div>
    </div>
  );
}

function MiniStep({ number, label }: { number: string; label: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2.5">
      <p className="text-[10px] font-bold text-cyan-300">{number}</p>
      <p className="mt-1 text-xs font-semibold text-slate-100">{label}</p>
    </div>
  );
}

function MetricCard({ label, value, sub, icon: Icon, tone }: {
  label: string;
  value: string;
  sub: string;
  icon: typeof MapPin;
  tone: "blue" | "violet" | "emerald" | "amber";
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-800",
    violet: "bg-violet-50 text-violet-800",
    emerald: "bg-emerald-50 text-emerald-800",
    amber: "bg-amber-50 text-amber-800",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">{value}</p>
        </div>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}><Icon size={19} /></span>
      </div>
      <p className="mt-3 text-[11px] text-slate-500">{sub}</p>
    </div>
  );
}
