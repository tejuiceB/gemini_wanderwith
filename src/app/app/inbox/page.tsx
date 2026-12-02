"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Clock3, MessageSquare, Search, Sparkles } from "lucide-react";
import { OperationsHeader, StatusPill } from "@/components/app/OperationsUI";
import { stageLeadFollowUp, updateLeadStatus, type LeadStatus } from "@/lib/operations-demo";
import { useOperationsState } from "@/hooks/useOperationsState";

type Filter = "All" | LeadStatus;

export default function InboxPage() {
  const { state, error, refresh } = useOperationsState();
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  const leads = useMemo(() => (state?.leads || []).filter((lead) => {
    const matchesStatus = filter === "All" || lead.status === filter;
    const matchesQuery = `${lead.name} ${lead.destination} ${lead.lastMessage}`.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesQuery;
  }), [filter, query, state]);

  function stageReply(leadId: string) {
    try {
      const action = stageLeadFollowUp(leadId);
      setNotice(`Draft staged: ${action.title}. Review and approve it in the activity hub.`);
      refresh();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Could not stage this reply.");
    }
  }

  function changeStatus(leadId: string, status: LeadStatus) {
    try {
      updateLeadStatus(leadId, status);
      setNotice("Lead status updated and added to the audit trail.");
      refresh();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Could not update this lead.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-4 py-6 pb-28 sm:px-7 lg:px-10 lg:py-9 lg:pb-10">
      <div className="mx-auto max-w-[1200px]">
        <OperationsHeader
          eyebrow="Customer relationship management"
          title="Unified conversation inbox"
          description="Triage enquiries from WhatsApp, email and calls. Review AI reply drafts, keep lead status current, and stage follow-ups for approval."
          action={<Link href="/app/ai" className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"><Sparkles size={16} /> Ask Mochi</Link>}
        />
        {error && <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}
        {notice && <div aria-live="polite" className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">{notice}</div>}

        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <InboxStat label="Unread enquiries" value={String(state?.leads.filter((lead) => lead.status === "Pending").length || 0)} tone="blue" />
          <InboxStat label="Hot prospects" value={String(state?.leads.filter((lead) => lead.priority === "Hot" && lead.status !== "Confirmed").length || 0)} tone="rose" />
          <InboxStat label="Drafts awaiting review" value={String(state?.actions.filter((action) => action.type === "follow_up" && action.status === "pending").length || 0)} tone="amber" />
        </div>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex flex-wrap gap-1.5">
              {(["All", "Pending", "Follow-up sent", "Confirmed"] as Filter[]).map((value) => (
                <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-full px-3 py-2 text-xs font-semibold transition ${filter === value ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{value === "Follow-up sent" ? "Demo follow-up" : value}</button>
              ))}
            </div>
            <label className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 sm:w-72">
              <Search size={16} className="shrink-0 text-slate-400" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search leads…" className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-slate-400" />
            </label>
          </div>

          <div className="divide-y divide-slate-100">
            {leads.map((lead) => (
              <article key={lead.id} className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_1.2fr_auto] lg:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-slate-950">{lead.name}</h2>
                    <StatusPill tone={lead.priority === "Hot" ? "red" : lead.priority === "Warm" ? "amber" : "blue"}>{lead.priority} lead</StatusPill>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{lead.destination} · {lead.channel} · ₹{lead.value.toLocaleString("en-IN")} estimated</p>
                  <div className="mt-2 flex items-center gap-2">
                    <StatusPill tone={lead.status === "Confirmed" ? "green" : lead.status === "Follow-up sent" ? "violet" : "amber"}>{lead.status === "Follow-up sent" ? "Demo follow-up approved" : lead.status}</StatusPill>
                    <span className="text-xs text-slate-400">New enquiry</span>
                  </div>
                  <p className="mt-3 text-sm leading-5 text-slate-700">“{lead.lastMessage}”</p>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-blue-800"><Sparkles size={14} /> Mochi reply draft</div>
                  <p className="mt-2 text-sm leading-5 text-slate-700">{lead.replyDraft}</p>
                  <p className="mt-2 text-[11px] text-slate-500">Review before approval · no message has been sent</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  {lead.status === "Pending" ? (
                    <button type="button" onClick={() => stageReply(lead.id)} className="inline-flex items-center gap-2 rounded-full bg-blue-700 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-800"><MessageSquare size={14} /> Stage follow-up</button>
                  ) : lead.status !== "Confirmed" ? (
                    <button type="button" onClick={() => changeStatus(lead.id, "Confirmed")} className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"><Check size={14} /> Mark confirmed</button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"><Check size={13} /> Customer confirmed</span>
                  )}
                  {lead.status === "Pending" && <button type="button" onClick={() => changeStatus(lead.id, "Confirmed")} className="rounded-full border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">Mark confirmed</button>}
                </div>
              </article>
            ))}
            {!leads.length && <div className="p-10 text-center text-sm text-slate-500">No enquiries match this filter.</div>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-xs text-slate-500 sm:px-5">
            <span className="inline-flex items-center gap-1.5"><Clock3 size={13} /> Sample inbox · records stored on this device only</span>
            <Link href="/app/activity" className="inline-flex items-center gap-1 font-semibold text-blue-800 hover:text-blue-950">Open approval queue <ArrowUpRight size={14} /></Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function InboxStat({ label, value, tone }: { label: string; value: string; tone: "blue" | "rose" | "amber" }) {
  const color = { blue: "bg-blue-50 text-blue-800", rose: "bg-rose-50 text-rose-800", amber: "bg-amber-50 text-amber-800" }[tone];
  return <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">{label}</p><p className={`mt-2 inline-flex rounded-lg px-2.5 py-1 text-xl font-bold ${color}`}>{value}</p></div>;
}
