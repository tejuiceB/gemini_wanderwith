"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { confirmSignUp, resendConfirmationCode } from "@/lib/auth/cognito";

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-sm text-slate-400">Loading…</div>}>
      <VerifyContent />
    </Suspense>
  );
}

function VerifyContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  function handleChange(index: number, value: string) {
    if (value.length > 1) value = value[value.length - 1];
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits entered
    if (newCode.every((d) => d) && newCode.join("").length === 6) {
      handleVerify(newCode.join(""));
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setCode(pasted.split(""));
      inputRefs.current[5]?.focus();
      handleVerify(pasted);
    }
  }

  async function handleVerify(otp?: string) {
    const codeStr = otp || code.join("");
    if (codeStr.length !== 6) { setError("Please enter the full 6-digit code."); return; }
    if (!email) { setError("Email is required. Please go back and sign up again."); return; }

    setLoading(true);
    setError("");

    try {
      await confirmSignUp(email, codeStr);
      setSuccess(true);
      setTimeout(() => { window.location.href = "/signin"; }, 2000);
    } catch (err: unknown) {
      const authErr = err as { message?: string };
      setError(authErr.message || "Invalid verification code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resendCooldown > 0 || !email) return;
    try {
      await resendConfirmationCode(email);
      setResendCooldown(60);
      setError("");
    } catch (err: unknown) {
      const authErr = err as { message?: string };
      setError(authErr.message || "Failed to resend code.");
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
        <h2 className="text-xl font-bold text-slate-900">Email Verified!</h2>
        <p className="text-sm text-slate-500">Redirecting you to sign in…</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Icon */}
      <div className="flex justify-center">
        <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center">
          <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
      </div>

      {/* Heading */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-serif">
          Verify Your Email
        </h1>
        <p className="text-sm text-slate-500">
          We&apos;ve sent a 6-digit verification code to
          <br />
          <span className="font-medium text-slate-700">{email || "your email"}</span>
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700 text-center">
          {error}
        </div>
      )}

      {/* PIN Input */}
      <div className="flex justify-center gap-3" onPaste={handlePaste}>
        {code.map((digit, i) => (
          <input
            key={i}
            ref={(el) => { inputRefs.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className={`w-12 h-14 rounded-xl text-center text-xl font-bold border-2 transition-all focus:outline-none ${
              digit
                ? "bg-slate-50 border-slate-300 text-slate-900"
                : "bg-slate-50 border-slate-200 text-slate-400"
            } focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10`}
          />
        ))}
      </div>

      {/* Verify Button */}
      <button
        onClick={() => handleVerify()}
        disabled={loading || code.join("").length !== 6}
        className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-60 disabled:pointer-events-none shadow-xs"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Verifying…
          </span>
        ) : (
          "Verify Email"
        )}
      </button>

      {/* Resend */}
      <p className="text-center text-sm text-slate-500">
        Didn&apos;t get the code?{" "}
        {resendCooldown > 0 ? (
          <span className="text-slate-400">Resend in {resendCooldown}s</span>
        ) : (
          <button onClick={handleResend} className="font-semibold text-slate-900 hover:underline">
            Resend Code
          </button>
        )}
      </p>

      {/* Back */}
      <p className="text-center">
        <Link href="/signup" className="text-sm font-medium text-slate-500 hover:text-slate-700">
          ← Back to Sign Up
        </Link>
      </p>
    </div>
  );
}
