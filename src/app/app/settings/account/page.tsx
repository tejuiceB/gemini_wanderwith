"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Check, KeyRound, Mail, AtSign, Phone, Fingerprint, ShieldCheck, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { api, type Row } from "@/lib/api/client";
import { changePassword, forgotPassword } from "@/lib/auth/cognito";

/**
 * Account Info & Security.
 *
 * Flutter parity: account_info_screen.dart shows read-only identity rows
 * (email, username, phone, sign-in method, copyable user ID) followed by
 * security actions. Password change goes through Cognito with the current
 * password, exactly as Flutter's "Change Password" dialog does.
 *
 * Not yet implemented here: change email (OTP), add/change phone (SMS OTP)
 * and TOTP enrolment — those need Cognito flows the web client doesn't expose.
 */
export default function AccountInfoPage() {
  const { user, profile } = useAuth();
  const [row, setRow] = useState<Row | null>(null);
  const [copied, setCopied] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  useEffect(() => {
    api.getOwnProfileRow().then(setRow).catch(() => {});
  }, []);

  const info = [
    { icon: Mail, label: "Email Address", value: user?.email ?? "—" },
    { icon: AtSign, label: "Username", value: profile?.username ? `@${profile.username}` : "—" },
    { icon: Phone, label: "Phone Number", value: String(row?.phone ?? "") || "Not added" },
    { icon: Fingerprint, label: "Sign-In Method", value: "Email & password" },
  ];

  async function sendReset() {
    if (resetBusy || !user?.email) return;
    setResetBusy(true);
    try {
      await forgotPassword(user.email);
      setResetSent(true);
    } catch { /* surfaced by the button state */ }
    finally { setResetBusy(false); }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/app/settings" aria-label="Back to settings" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Account Info &amp; Security</h1>
      </div>

      <section className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden mb-6">
        {info.map((i) => (
          <div key={i.label} className="flex items-center gap-4 px-4 py-4">
            <span className="w-9 h-9 rounded-xl bg-slate-100 grid place-items-center shrink-0">
              <i.icon size={18} className="text-slate-600" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-xs text-slate-500">{i.label}</span>
              <span className="block text-sm font-medium text-slate-900 truncate">{i.value}</span>
            </span>
          </div>
        ))}

        <div className="flex items-center gap-4 px-4 py-4">
          <span className="w-9 h-9 rounded-xl bg-slate-100 grid place-items-center shrink-0">
            <Fingerprint size={18} className="text-slate-600" />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-xs text-slate-500">User ID</span>
            <span className="block text-sm font-mono text-slate-900 truncate">{user?.userId ?? "—"}</span>
          </span>
          <button
            onClick={async () => {
              if (!user?.userId) return;
              await navigator.clipboard.writeText(user.userId);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            aria-label="Copy user ID"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
          >
            {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
          </button>
        </div>
      </section>

      <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 px-1">Security</h2>
      <section className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
        <button onClick={() => setPwOpen(true)} className="flex items-center gap-4 w-full px-4 py-4 hover:bg-slate-50 transition-colors text-left">
          <span className="w-9 h-9 rounded-xl bg-slate-100 grid place-items-center shrink-0">
            <KeyRound size={18} className="text-slate-600" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-medium text-slate-900">Change Password</span>
            <span className="block text-xs text-slate-500">Update password using current password</span>
          </span>
        </button>

        <button onClick={sendReset} disabled={resetBusy || resetSent}
          className="flex items-center gap-4 w-full px-4 py-4 hover:bg-slate-50 transition-colors text-left disabled:opacity-70">
          <span className="w-9 h-9 rounded-xl bg-slate-100 grid place-items-center shrink-0">
            <ShieldCheck size={18} className="text-slate-600" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-medium text-slate-900">Reset Password via Email OTP</span>
            <span className="block text-xs text-slate-500">
              {resetSent ? "Code sent — check your inbox" : "Send a 6-digit OTP code to your email"}
            </span>
          </span>
          {resetBusy && <Loader2 size={15} className="animate-spin text-slate-400" />}
        </button>
      </section>

      {pwOpen && <ChangePasswordDialog onClose={() => setPwOpen(false)} />}
    </div>
  );
}

function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit() {
    if (busy) return;
    if (!current) { setError("Enter current password"); return; }
    if (next.length < 8) { setError("Password must be at least 8 characters"); return; }
    if (next !== confirm) { setError("Passwords do not match"); return; }
    setBusy(true);
    setError("");
    try {
      await changePassword(current, next);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't update your password.");
    } finally { setBusy(false); }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="pw-title"
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 px-4"
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6">
        <h2 id="pw-title" className="text-lg font-bold text-slate-900 mb-4">Change Password</h2>

        {done ? (
          <>
            <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2.5 mb-5">
              Password updated successfully.
            </p>
            <button onClick={onClose} className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800">Done</button>
          </>
        ) : (
          <>
            {[
              { id: "cur", label: "Current password", v: current, set: setCurrent, ac: "current-password" },
              { id: "new", label: "New password", v: next, set: setNext, ac: "new-password" },
              { id: "cfm", label: "Confirm new password", v: confirm, set: setConfirm, ac: "new-password" },
            ].map((f) => (
              <div key={f.id} className="mb-3">
                <label htmlFor={f.id} className="block text-sm font-medium text-slate-700 mb-1.5">{f.label}</label>
                <input id={f.id} type="password" value={f.v} autoComplete={f.ac}
                  onChange={(e) => f.set(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400" />
              </div>
            ))}
            {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
            <div className="flex gap-3 mt-4">
              <button onClick={onClose} disabled={busy}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                Cancel
              </button>
              <button onClick={submit} disabled={busy}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60">
                {busy ? "Updating…" : "Update"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
