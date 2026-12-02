"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { completeOAuthSignIn, clearPkceState, getGoogleSignInUrl } from "@/lib/auth/cognito";

/**
 * Cognito hosted-UI redirect target.
 *
 * Google sign-in returns here with `?code=…`; the code is exchanged for tokens
 * and the session is persisted before the user is sent into the app. Without
 * this step the hosted-UI flow lands on /app with no session and bounces
 * straight back to /signin.
 */
function AuthCallback() {
  const [error, setError] = useState<string | null>(null);
  // The authorization code is single-use, so the exchange must never be
  // started twice even if this component re-renders.
  const startedRef = useRef(false);

  // Empty dependency list on purpose. The query string is read directly from
  // the URL rather than via useSearchParams(), because rewriting the history
  // entry below would change that hook's value and re-run this effect.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const search = new URLSearchParams(window.location.search);
    const code = search.get("code");
    const oauthError =
      search.get("error_description") ?? search.get("error");

    if (oauthError) {
      setError(oauthError);
      return;
    }
    if (!code) {
      setError("No authorization code was returned by the identity provider.");
      return;
    }

    // An authorization code is single-use. Remove it from the address bar
    // immediately so refreshing, or navigating back to this page, cannot
    // resubmit a code that Cognito has already burned.
    window.history.replaceState(null, "", "/auth/callback");

    completeOAuthSignIn(code)
      .then(() => {
        // A hard navigation, not router.replace: the history entry was
        // rewritten above (which desyncs the client router), and a full load
        // guarantees AuthProvider boots with the freshly stored session.
        window.location.replace("/app");
      })
      .catch((err: { message?: string }) => {
        setError(err?.message || "Google sign-in could not be completed.");
      });
  }, []);

  if (error) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-serif">
          Sign-in failed
        </h1>
        <p className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
        <button
          type="button"
          onClick={async () => {
            // Start a completely fresh flow: clearing the old PKCE record
            // guarantees the retry cannot reuse a spent code or verifier.
            clearPkceState();
            try {
              window.location.href = await getGoogleSignInUrl();
            } catch {
              window.location.href = "/signin";
            }
          }}
          className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
        >
          Try signing in again
        </button>
        <Link
          href="/signin"
          className="inline-block text-sm font-medium text-slate-500 hover:text-slate-900 underline underline-offset-4"
        >
          Use email and password instead
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-center" aria-busy="true">
      <div className="mx-auto h-8 w-8 rounded-full border-2 border-slate-200 border-t-slate-900 animate-spin" />
      <p className="text-sm text-slate-500">Completing sign-in…</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3 text-center" aria-busy="true">
          <div className="mx-auto h-8 w-8 rounded-full border-2 border-slate-200 border-t-slate-900 animate-spin" />
          <p className="text-sm text-slate-500">Completing sign-in…</p>
        </div>
      }
    >
      <AuthCallback />
    </Suspense>
  );
}
