"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "./AuthContext";

/**
 * Restricts a route to a specific profile role.
 *
 * Flutter parity: agency surfaces (Create Package, Agency Dashboard) are gated
 * on `authService.userProfile?.role == 'agency'` (see main_screen.dart:230).
 * The web must apply the same rule rather than relying on hidden nav links.
 *
 * Note: this is defence-in-depth for the UI only. The backend independently
 * authorizes every agency mutation — verified by direct API probing.
 */
export function RoleGuard({
  role,
  children,
}: {
  role: "agency" | "traveler";
  children: React.ReactNode;
}) {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6" aria-busy="true">
        <div className="h-9 w-64 rounded-lg bg-slate-100 animate-pulse" />
        <div className="h-40 rounded-2xl bg-slate-100 animate-pulse" />
      </div>
    );
  }

  if (profile?.role !== role) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-6">
        <div className="w-14 h-14 rounded-full bg-amber-50 grid place-items-center mx-auto mb-4">
          <ShieldAlert size={24} className="text-amber-600" />
        </div>
        <h1 className="text-lg font-bold text-slate-900 mb-1">
          {role === "agency" ? "Agency account required" : "Traveler account required"}
        </h1>
        <p className="text-sm text-slate-500 mb-6">
          {role === "agency"
            ? "This area is only available to travel agency accounts. Your account is registered as a traveler."
            : "This area is only available to traveler accounts."}
        </p>
        <Link
          href="/app"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
