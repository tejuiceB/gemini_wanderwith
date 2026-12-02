"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight, LogOut, Trash2, Lock, Bookmark, Archive, Bell, Palette, Compass,
  FileText, HelpCircle, MessageSquarePlus, Info, ShieldCheck, AlertTriangle, Loader2,
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { api } from "@/lib/api/client";
import { signOut, verifyPassword } from "@/lib/auth/cognito";

/**
 * Settings.
 *
 * Flutter parity: settings_screen.dart composes six sections —
 * Account & Security, Preferences, Privacy & Safety, Your Activity,
 * Help & Legal, Danger Zone. Labels and subtitles below match those widgets.
 */

const APP_VERSION = "1.0.1+7"; // help_legal_section.dart — settings_screen passes '1.0.1+7'

type Row = { icon: typeof Lock; label: string; subtitle?: string; href: string };

export default function SettingsPage() {
  const { logout, profile, user } = useAuth();
  const router = useRouter();

  // Flutter section order: Account, Preferences, MOCHI, Privacy & Safety,
  // Your Activity & Content, Help & Support, Legal, About, Danger Zone.
  const sections: Array<{ title: string; items: Row[] }> = [
    {
      title: "Account",
      items: [{
        icon: ShieldCheck,
        label: "Account Info & Security",
        subtitle: [user?.email, profile?.username && `@${profile.username}`].filter(Boolean).join(" • "),
        href: "/app/settings/account",
      }],
    },
    {
      title: "Preferences",
      items: [
        { icon: Palette, label: "Appearance Theme", subtitle: "System, light or dark theme", href: "/app/settings/appearance" },
        { icon: Bell, label: "Notification Preferences", subtitle: "Categories, language, quiet hours", href: "/app/settings/notifications" },
      ],
    },
    {
      title: "Mochi",
      items: [{
        icon: Compass,
        label: "Mochi",
        subtitle: "Your travel companion",
        href: "/app/settings/mochi",
      }],
    },
    {
      title: "Privacy & Safety",
      items: [{
        icon: Lock,
        label: "Privacy Controls",
        subtitle: "Account visibility, trip privacy & blocked accounts",
        href: "/app/settings/privacy",
      }],
    },
    {
      title: "Your Activity & Content",
      items: [
        { icon: Bookmark, label: "Saved Posts", subtitle: "Posts you've bookmarked for travel inspiration", href: "/app/settings/saved" },
        { icon: Archive, label: "Archived Posts", subtitle: "Posts hidden from your public profile", href: "/app/settings/archived" },
      ],
    },
    {
      title: "Help & Support",
      items: [
        { icon: HelpCircle, label: "Contact Support", subtitle: "wanderwithplan@gmail.com", href: "mailto:wanderwithplan@gmail.com?subject=WanderWith%20Support%20Request" },
        { icon: MessageSquarePlus, label: "Send Feedback", subtitle: "Suggest a feature or report an issue", href: "mailto:feedback@wanderwith.online" },
      ],
    },
    {
      title: "Legal",
      items: [
        { icon: FileText, label: "Terms & Conditions", subtitle: "User agreement and service terms", href: "/terms" },
        { icon: FileText, label: "Privacy Policy", subtitle: "How your data is protected and used", href: "/privacy" },
      ],
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif mb-8">Settings</h1>

      <div className="space-y-8">
        {sections.map((section) => (
          <div key={section.title}>
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 px-1">{section.title}</h2>
            <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
              {section.items.map((item) => {
                const Icon = item.icon;
                const external = item.href.startsWith("mailto:");
                const inner = (
                  <>
                    <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                      <Icon size={18} className="text-slate-600" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-medium text-slate-900">{item.label}</span>
                      {item.subtitle && <span className="block text-xs text-slate-500 truncate">{item.subtitle}</span>}
                    </span>
                    <ChevronRight size={16} className="text-slate-300 shrink-0" />
                  </>
                );
                return external ? (
                  <a key={item.label} href={item.href} className="flex items-center gap-4 px-4 py-4 hover:bg-slate-50 transition-colors">{inner}</a>
                ) : (
                  <Link key={item.label} href={item.href} className="flex items-center gap-4 px-4 py-4 hover:bg-slate-50 transition-colors">{inner}</Link>
                );
              })}
            </div>
          </div>
        ))}

        {/* About — Flutter shows version + licenses as plain rows */}
        <div>
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 px-1">About</h2>
          <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
            <div className="flex items-center gap-4 px-4 py-4">
              <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                <Info size={18} className="text-slate-600" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-medium text-slate-900">Version</span>
                <span className="block text-xs text-slate-500">v{APP_VERSION}</span>
              </span>
            </div>
            <Link href="/app/settings/licenses" className="flex items-center gap-4 px-4 py-4 hover:bg-slate-50 transition-colors">
              <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                <FileText size={18} className="text-slate-600" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-medium text-slate-900">Open Source Licenses</span>
                <span className="block text-xs text-slate-500">Third-party software libraries</span>
              </span>
              <ChevronRight size={16} className="text-slate-300" />
            </Link>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 px-1">Danger Zone</h2>
          <div className="space-y-2">
            <LogOutRow onConfirm={logout} />
            <DeleteAccountRow onDeleted={() => router.replace("/signin")} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Flutter confirms logout with a dialog (danger_zone_section.dart:28-40). */
function LogOutRow({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-4 px-4 py-4 bg-white rounded-2xl border border-slate-200/80 hover:bg-red-50 hover:border-red-200 transition-colors shadow-xs"
      >
        <span className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center">
          <LogOut size={18} className="text-red-600" />
        </span>
        <span className="text-sm font-medium text-red-600">Log Out</span>
      </button>

      {open && (
        <ConfirmDialog
          title="Log Out"
          body="You'll need to sign in again to get back to your trips."
          confirmLabel="Log Out"
          onCancel={() => setOpen(false)}
          onConfirm={onConfirm}
        />
      )}
    </>
  );
}

/**
 * Delete Account.
 *
 * Flutter parity: danger_zone_section.dart:63-175 requires BOTH the account
 * password (verified before anything destructive — "Incorrect password") and
 * the literal word DELETE, then calls AuthService.deleteAccount().
 */
function DeleteAccountRow({ onDeleted }: { onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    if (busy) return;
    if (!password) { setError("Please enter your password"); return; }
    if (confirm !== "DELETE") { setError("Please type DELETE to confirm"); return; }

    setBusy(true);
    setError("");
    try {
      const ok = await verifyPassword(password);
      if (!ok) { setError("Incorrect password"); setBusy(false); return; }

      await api.deleteAccount();
      signOut();
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't delete your account.");
      setBusy(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-4 px-4 py-4 bg-white rounded-2xl border border-slate-200/80 hover:bg-red-50 hover:border-red-200 transition-colors shadow-xs text-left"
      >
        <span className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
          <Trash2 size={18} className="text-red-600" />
        </span>
        <span>
          <span className="block text-sm font-medium text-red-600">Delete Account</span>
          <span className="block text-xs text-slate-500">Permanently delete account, trips, and data</span>
        </span>
      </button>

      {open && (
        <div
          role="dialog" aria-modal="true" aria-labelledby="del-title"
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 px-4"
          onClick={(e) => { if (e.target === e.currentTarget && !busy) setOpen(false); }}
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
            <span className="w-12 h-12 rounded-full bg-red-50 grid place-items-center mb-4">
              <AlertTriangle size={22} className="text-red-600" />
            </span>
            <h2 id="del-title" className="text-lg font-bold text-slate-900 mb-1">Delete Account Permanently?</h2>
            <p className="text-sm text-slate-500 mb-4">
              All your trips, posts, followers, and social data will be permanently
              deleted from our servers.
            </p>

            <label htmlFor="del-pass" className="block text-sm font-medium text-slate-700 mb-1.5">Your password</label>
            <input
              id="del-pass" type="password" value={password} autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400"
            />

            <label htmlFor="del-confirm" className="block text-sm font-medium text-slate-700 mb-1.5">
              Type <span className="font-mono font-bold">DELETE</span> to confirm
            </label>
            <input
              id="del-confirm" value={confirm} autoComplete="off"
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400"
            />

            {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

            <div className="flex gap-3">
              <button onClick={() => setOpen(false)} disabled={busy}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-50">
                {busy ? <><Loader2 size={14} className="animate-spin" /> Deleting…</> : "Delete forever"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ConfirmDialog({ title, body, confirmLabel, onCancel, onConfirm }: {
  title: string; body: string; confirmLabel: string; onCancel: () => void; onConfirm: () => void;
}) {
  return (
    <div
      role="dialog" aria-modal="true"
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-1">{title}</h2>
        <p className="text-sm text-slate-500 mb-5">{body}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Cancel
          </button>
          <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
