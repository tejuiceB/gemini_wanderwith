"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "./AuthContext";

/**
 * Route protection for /app/*:
 *  - unauthenticated       -> /signin
 *  - authenticated, but no
 *    backend profile row   -> /onboarding
 * Renders a lightweight shell-level loader only during the initial session check.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, profileMissing, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace(`/signin?next=${encodeURIComponent(pathname || "/app")}`);
    } else if (profileMissing) {
      router.replace("/onboarding");
    }
  }, [loading, isAuthenticated, profileMissing, router, pathname]);

  if (loading || !isAuthenticated || profileMissing) {
    return <AppShellSkeleton />;
  }

  return <>{children}</>;
}

/**
 * Mirrors the app shell (sidebar + content) so the transition into the
 * authenticated app has no layout shift and no full-screen spinner.
 */
function AppShellSkeleton() {
  return (
    <div className="min-h-screen flex bg-slate-50" aria-busy="true" aria-label="Loading WanderWith">
      <div className="hidden lg:flex lg:w-[260px] xl:w-[280px] flex-col bg-white border-r border-slate-200/80 p-5 gap-2">
        <div className="h-9 w-40 rounded-lg bg-slate-100 animate-pulse mb-6" />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-10 rounded-xl bg-slate-100 animate-pulse" />
        ))}
        <div className="flex-1" />
        <div className="h-11 rounded-xl bg-slate-100 animate-pulse" />
      </div>
      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="h-10 max-w-[420px] rounded-xl bg-slate-100 animate-pulse" />
        <div className="h-28 max-w-[764px] rounded-2xl bg-slate-100 animate-pulse" />
        <div className="h-96 max-w-[764px] rounded-2xl bg-slate-100 animate-pulse" />
      </div>
    </div>
  );
}
