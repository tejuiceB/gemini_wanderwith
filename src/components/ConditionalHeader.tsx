"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";

/** Hides the marketing header on auth pages (/signin, /signup, /reset-password, /verify, /auth/callback) and app pages (/app/*) */
export default function ConditionalHeader() {
  const pathname = usePathname();

  const hideOn = ["/signin", "/signup", "/reset-password", "/verify", "/forgot-password", "/onboarding", "/auth", "/app"];
  const shouldHide = hideOn.some((route) => pathname === route || pathname.startsWith(route + "/") || pathname.startsWith("/app"));

  if (shouldHide) return null;
  return <Header />;
}
