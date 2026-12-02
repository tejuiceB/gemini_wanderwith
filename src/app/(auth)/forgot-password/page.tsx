"use client";

import { useState } from "react";
import Link from "next/link";
import { forgotPassword, confirmPassword } from "@/lib/auth/cognito";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError("");
    try {
      await forgotPassword(email);
      setStep("reset");
    } catch (err: unknown) {
      const authErr = err as { message?: string };
      setError(authErr.message || "Failed to send verification code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPw) { setError("Passwords don't match."); return; }
    if (newPassword.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    setError("");
    try {
      await confirmPassword(email, code, newPassword);
      setSuccess(true);
      setTimeout(() => { window.location.href = "/signin"; }, 2000);
    } catch (err: unknown) {
      const authErr = err as { message?: string };
      setError(authErr.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="space-y-6 text-center">
        <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-900">Password Reset!</h2>
        <p className="text-sm text-slate-500">Redirecting to sign in…</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-serif">
          {step === "email" ? "Forgot Password?" : "Reset Password"}
        </h1>
        <p className="text-sm text-slate-500">
          {step === "email"
            ? "Enter your email and we'll send a verification code."
            : `Enter the code sent to ${email} and your new password.`}
        </p>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>
      )}

      {step === "email" ? (
        <form onSubmit={handleSendCode} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300 transition-all" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60 transition-all shadow-xs">
            {loading ? "Sending…" : "Send Verification Code"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Verification Code</label>
            <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter 6-digit code" required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Create new password" required minLength={8} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Confirm Password</label>
            <input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} placeholder="Re-enter password" required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60 transition-all shadow-xs">
            {loading ? "Resetting…" : "Reset Password"}
          </button>
        </form>
      )}

      <p className="text-center">
        <Link href="/signin" className="text-sm font-medium text-slate-500 hover:text-slate-700">
          ← Back to Sign In
        </Link>
      </p>
    </div>
  );
}
