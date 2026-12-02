"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Clock3, History, Pencil, ShieldCheck, X } from "lucide-react";
import { OperationsHeader, StatusPill } from "@/components/app/OperationsUI";
import {
  formatTime, resolveOperationAction, updatePendingOperationAction,
  type OperationAction,
} from "@/lib/operations-demo";
import { useOperationsState } from "@/hooks/useOperationsState";

export default function ActivityPage() {
  const { state, error, refresh } = useOperationsState();
  const [notice, setNotice] = useState("");
  const pending = state?.actions.filter((action) => action.status === "pending") || [];
  const history = state?.audit || [];

  function decide(actionId: string, decision: "approve" | "reject") {
    try {
      resolveOperationAction(actionId, decision);
      setNotice(decision === "approve" ? "Approved. The local demo record and audit trail were updated; no external action was performed." : "Action rejected and recorded in the audit trail.");
      refresh();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Could not resolve this approval.");
      refresh();
    }
  }

  function saveEdit(action: OperationAction, values: { pickupTime?: string; message?: string }): boolean {
    try {
      updatePendingOperationAction(action.id, values);
      setNotice("Staged action updated and recorded in the audit trail.");
      refresh();
      return true;
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Could not update this staged action.");
      return false;
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-4 py-6 pb-28 sm:px-7 lg:px-10 lg:py-9 lg:pb-10">
      <div className="mx-auto max-w-[1200px]">
        <OperationsHeader
          eyebrow="Human in the loop"
          title="Approval & audit hub"
          description="Review the exact change, edit drafts, then approve or reject. Approved actions update only the local sample workspace."
          action={<Link href="/app/ai" className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">New command <ArrowUpRight size={15} /></Link>}
        />
        {error && <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}
        {notice && <div aria-live="polite" className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">{notice}</div>}

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-800"><ShieldCheck size={18} /></span><div><h2 className="font-bold text-slate-950">Waiting for your decision</h2><p className="text-xs text-slate-500">{pending.length} action{pending.length === 1 ? "" : "s"} awaiting approval</p></div></div>
            <StatusPill tone={pending.length ? "amber" : "green"}>{pending.length ? "Approval required" : "All clear"}</StatusPill>
          </div>
          <div className="space-y-3">
            {pending.map((action) => <ActionCard key={action.id} action={action} state={state} onDecision={decide} onSave={saveEdit} />)}
            {!pending.length && <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-9 text-center"><Check className="mx-auto text-emerald-600" size={25} /><p className="mt-2 text-sm font-semibold text-slate-800">No pending approvals</p><p className="mt-1 text-xs text-slate-500">Mochi’s next proposed actions will appear here.</p></div>}
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-800"><History size={18} /></span><div><h2 className="font-bold text-slate-950">Workflow audit trail</h2><p className="text-xs text-slate-500">Recent local decisions and simulated operations</p></div></div>
          <ol className="divide-y divide-slate-100">
            {history.map((item) => (
              <li key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${item.result === "success" ? "bg-emerald-500" : item.result === "warning" ? "bg-amber-500" : "bg-blue-500"}`} />
                <div className="min-w-0 flex-1"><p className="text-sm leading-5 text-slate-800">{item.event}</p><p className="mt-1 text-[11px] text-slate-500">{item.actor} · {new Date(item.at).toLocaleString()}</p></div>
              </li>
            ))}
            {!history.length && <li className="py-5 text-center text-sm text-slate-500">No workflow activity has been recorded.</li>}
          </ol>
        </section>
        <p className="mt-5 text-center text-xs text-slate-500">Approval is a demo-only state change. No WhatsApp, email, supplier, payment or booking API is connected.</p>
      </div>
    </div>
  );
}

function ActionCard({ action, state, onDecision, onSave }: {
  action: OperationAction;
  state: ReturnType<typeof useOperationsState>["state"];
  onDecision: (id: string, decision: "approve" | "reject") => void;
  onSave: (action: OperationAction, values: { pickupTime?: string; message?: string }) => boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [pickupTime, setPickupTime] = useState(action.pickupTime || "");
  const [message, setMessage] = useState(action.message || "");
  const leads = state?.leads.filter((lead) => action.leadIds?.includes(lead.id)) || [];
  const trip = state?.trips.find((item) => item.id === action.tripId);
  const booking = state?.bookings.find((item) => item.id === action.bookingId);
  const canEditMessage = ["follow_up", "broadcast", "payment_reminder"].includes(action.type);

  function submitEdit() {
    if (onSave(action, action.type === "pickup_update" ? { pickupTime } : { message })) setEditing(false);
  }

  return (
    <article className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><StatusPill tone="amber">{action.type.replaceAll("_", " ")}</StatusPill><span className="text-[11px] text-slate-500"><Clock3 size={12} className="mr-1 inline" />{new Date(action.createdAt).toLocaleString()}</span></div>
          <h3 className="mt-2 text-base font-bold text-slate-950">{action.title}</h3>
          <p className="mt-1 text-sm leading-5 text-slate-600">{action.description}</p>
          {action.type === "pickup_update" && <div className="mt-3 rounded-xl border border-blue-100 bg-white p-3 text-sm text-slate-700"><span className="font-semibold">{trip?.name || action.destination}</span><span className="mx-2 text-slate-300">·</span>{trip?.pickupLocation || "Pickup location"}<span className="mx-2 text-slate-300">·</span>Proposed {action.pickupTime ? formatTime(action.pickupTime) : "time missing"}</div>}
          {action.type === "follow_up" && <p className="mt-3 text-xs font-medium text-slate-600">Recipients: {leads.map((lead) => `${lead.name} (${lead.status})`).join(", ") || "No eligible leads"}</p>}
          {action.type === "broadcast" && <p className="mt-3 text-xs font-medium text-slate-600">Recipients: {trip?.confirmedCount || 0} confirmed {trip?.destination || "group"} travellers</p>}
          {action.type === "payment_reminder" && <p className="mt-3 text-xs font-medium text-slate-600">Booking: {booking?.vendor || "Unknown vendor"} · {booking?.reference || "Reference unavailable"}</p>}
          {action.message && !editing && <blockquote className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-sm leading-5 text-slate-700">“{action.message}”</blockquote>}
          {editing && (
            <div className="mt-3 space-y-3 rounded-xl border border-blue-200 bg-white p-3">
              {action.type === "pickup_update" ? (
                <label className="block text-xs font-semibold text-slate-700">Pickup time
                  <input type="time" value={pickupTime} onChange={(event) => setPickupTime(event.target.value)} className="mt-1.5 block rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400" />
                </label>
              ) : canEditMessage ? (
                <label className="block text-xs font-semibold text-slate-700">Message draft
                  <textarea rows={3} maxLength={500} value={message} onChange={(event) => setMessage(event.target.value)} className="mt-1.5 block w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal leading-5 outline-none focus:border-blue-400" />
                </label>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={submitEdit} className="rounded-full bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800">Save changes</button>
                <button type="button" onClick={() => setEditing(false)} className="rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              </div>
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
          {!editing && (canEditMessage || action.type === "pickup_update") && <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Pencil size={13} /> Edit</button>}
          <button type="button" onClick={() => onDecision(action.id, "reject")} className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 py-2.5 text-xs font-bold text-rose-800 hover:bg-rose-50"><X size={14} /> Reject</button>
          <button type="button" onClick={() => onDecision(action.id, "approve")} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"><Check size={14} /> Approve</button>
        </div>
      </div>
    </article>
  );
}
