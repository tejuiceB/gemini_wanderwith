"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

export function CreateMenu({ variant = "sidebar" }: { variant?: "sidebar" | "fab" }) {
  return variant === "sidebar" ? (
    <Link
      href="/app/create"
      className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.98] transition-all shadow-xs"
    >
      <Plus size={17} strokeWidth={2.5} />
      Plan a trip
    </Link>
  ) : (
    <Link
      href="/app/create"
      aria-label="Plan a trip"
      className="flex items-center justify-center w-12 h-12 -mt-4 rounded-full bg-slate-900 text-white shadow-lg active:scale-90 transition-transform"
    >
      <Plus size={22} strokeWidth={2.5} />
    </Link>
  );
}
