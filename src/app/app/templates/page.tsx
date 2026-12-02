"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LayoutTemplate, MapPin, CalendarDays, Users } from "lucide-react";
import { api, type Row } from "@/lib/api/client";

/**
 * Trip templates.
 *
 * Flutter parity: TemplateService.getPublicTemplates calls the `listTemplates`
 * data operation with `{ location?, limit: 30 }` (template_service.dart:30-39).
 * Choosing one seeds the Create Trip wizard.
 */
export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getTripTemplates()
      .then(setTemplates)
      .catch((e) => setError(e instanceof Error ? e.message : "Couldn't load templates"))
      .finally(() => setLoading(false));
  }, []);

  function useTemplate(t: Row) {
    const params = new URLSearchParams();
    const loc = String(t.location ?? "");
    const name = String(t.name ?? t.template_name ?? "");
    if (loc) params.set("location", loc);
    if (name) params.set("name", name);
    if (t.id) params.set("template", String(t.id));
    router.push(`/app/create?${params.toString()}`);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-2">
        <Link href="/app" aria-label="Back" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Start from Template</h1>
      </div>
      <p className="text-sm text-slate-500 mb-8">Reuse a saved trip structure to plan faster.</p>

      {loading && (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />)}
        </div>
      )}

      {!loading && error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>
      )}

      {!loading && !error && templates.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-10 text-center">
          <LayoutTemplate size={28} className="mx-auto text-slate-300 mb-3" />
          <h2 className="font-semibold text-slate-900 mb-1">No templates yet</h2>
          <p className="text-sm text-slate-500 mb-5">
            Save a trip as a template from its dashboard and it will show up here.
          </p>
          <Link href="/app/create" className="inline-flex px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800">
            Plan a trip instead
          </Link>
        </div>
      )}

      {!loading && templates.length > 0 && (
        <ul className="space-y-3">
          {templates.map((t) => (
            <li key={String(t.id)}>
              <button
                onClick={() => useTemplate(t)}
                className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 transition-colors text-left"
              >
                <span className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 grid place-items-center shrink-0">
                  <LayoutTemplate size={20} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-slate-900 truncate">
                    {String(t.name ?? t.template_name ?? "Untitled template")}
                  </span>
                  <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                    {t.location != null && <span className="inline-flex items-center gap-1"><MapPin size={11} />{String(t.location)}</span>}
                    {t.duration_days != null && <span className="inline-flex items-center gap-1"><CalendarDays size={11} />{String(t.duration_days)} days</span>}
                    {t.use_count != null && <span className="inline-flex items-center gap-1"><Users size={11} />used {String(t.use_count)}×</span>}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
