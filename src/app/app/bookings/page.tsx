"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, CalendarClock, CreditCard, Plane, Hotel, CarFront, ShieldCheck } from "lucide-react";
import { OperationsHeader, StatusPill } from "@/components/app/OperationsUI";
import { stagePaymentReminder } from "@/lib/operations-demo";
import { useOperationsState } from "@/hooks/useOperationsState";

const categoryIcon = { Flight: Plane, Hotel, Cab: CarFront };

export default function BookingsPage() {
  const { state, error, refresh } = useOperationsState();
  const [notice, setNotice] = useState("");
  const bookings = state?.bookings || [];

  function stageReminder(bookingId: string) {
    try {
      const action = stagePaymentReminder(bookingId);
      setNotice(`${action.title} is awaiting approval. No payment reminder was sent.`);
      refresh();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Could not stage a payment reminder.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-4 py-6 pb-28 sm:px-7 lg:px-10 lg:py-9 lg:pb-10">
      <div className="mx-auto max-w-[1200px]">
        <OperationsHeader
          eyebrow="Booking operations"
          title="Bookings & vendors"
          description="Track sample supplier reservations, confirmation states and payment deadlines. Any reminder requires human review."
          action={<Link href="/app/activity" className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Approval queue <ArrowUpRight size={15} /></Link>}
        />
        {error && <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}
        {notice && <div aria-live="polite" className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">{notice}</div>}

        <section className="mb-5 grid gap-3 sm:grid-cols-3">
          <Stat label="Reservations" value={String(bookings.length)} detail="Across sample group trips" />
          <Stat label="Confirmed" value={String(bookings.filter((item) => item.status === "Confirmed").length)} detail="Illustrative supplier records" />
          <Stat label="Needs attention" value={String(bookings.filter((item) => item.status !== "Confirmed").length)} detail="Vendor confirmation or payment" />
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-slate-100 px-5 py-4 sm:grid-cols-[1fr_150px_150px]">
            <h2 className="text-sm font-bold text-slate-900">Supplier reservations</h2>
            <span className="hidden text-xs font-semibold text-slate-500 sm:block">Status</span>
            <span className="text-right text-xs font-semibold text-slate-500">Amount</span>
          </div>
          <div className="divide-y divide-slate-100">
            {bookings.map((booking) => {
              const Icon = categoryIcon[booking.category];
              return (
                <article key={booking.id} className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_150px_150px_auto] lg:items-center">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-800"><Icon size={20} /></span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-950">{booking.vendor}</h3><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{booking.category}</span></div>
                      <p className="mt-1 text-sm text-slate-600">{booking.tripName}</p>
                      <p className="mt-1 text-xs text-slate-500">Reference {booking.reference}{booking.dueDate ? ` · Due ${new Date(`${booking.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : ""}</p>
                      {booking.lastReminder && <p className="mt-1 text-xs text-emerald-700">Demo reminder approved {new Date(booking.lastReminder).toLocaleString()}</p>}
                    </div>
                  </div>
                  <div className="lg:justify-self-start"><StatusPill tone={booking.status === "Confirmed" ? "green" : booking.status === "Payment due" ? "amber" : "blue"}>{booking.status}</StatusPill></div>
                  <div className="text-right"><p className="font-bold text-slate-950">₹{booking.amount.toLocaleString("en-IN")}</p><p className="mt-0.5 text-[11px] text-slate-500">Sample value</p></div>
                  <div className="flex justify-end">
                    {booking.status === "Payment due" ? (
                      <button type="button" onClick={() => stageReminder(booking.id)} className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2.5 text-xs font-bold text-amber-950 hover:bg-amber-200"><CreditCard size={14} /> Stage reminder</button>
                    ) : booking.status === "Pending vendor" ? (
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500"><Building2 size={14} /> Awaiting supplier</span>
                    ) : (
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700"><ShieldCheck size={14} /> Recorded</span>
                    )}
                  </div>
                </article>
              );
            })}
            {!bookings.length && <p className="p-10 text-center text-sm text-slate-500">No sample reservations are available.</p>}
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-500"><CalendarClock size={14} /> Vendor, payment and booking integrations are not connected in this prototype.</div>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-950">{value}</p><p className="mt-1 text-[11px] text-slate-500">{detail}</p></div>;
}
