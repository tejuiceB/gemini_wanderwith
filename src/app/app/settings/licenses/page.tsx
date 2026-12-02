"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Open Source Licenses.
 * Flutter parity: help_legal_section.dart opens Flutter's built-in
 * `showLicensePage`. The web equivalent lists the runtime dependencies this
 * application actually ships.
 */
const LIBRARIES = [
  { name: "Next.js", license: "MIT", url: "https://github.com/vercel/next.js/blob/canary/license.md" },
  { name: "React", license: "MIT", url: "https://github.com/facebook/react/blob/main/LICENSE" },
  { name: "Tailwind CSS", license: "MIT", url: "https://github.com/tailwindlabs/tailwindcss/blob/master/LICENSE" },
  { name: "lucide-react", license: "ISC", url: "https://github.com/lucide-icons/lucide/blob/main/LICENSE" },
  { name: "amazon-cognito-identity-js", license: "Apache-2.0", url: "https://github.com/aws-amplify/amplify-js/blob/main/LICENSE" },
  { name: "jwt-decode", license: "MIT", url: "https://github.com/auth0/jwt-decode/blob/main/LICENSE" },
];

export default function LicensesPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center gap-3 mb-2">
        <Link href="/app/settings" aria-label="Back to settings" className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Open Source Licenses</h1>
      </div>
      <p className="text-sm text-slate-500 mb-8">Third-party software libraries used by WanderWith.</p>

      <ul className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
        {LIBRARIES.map((l) => (
          <li key={l.name}>
            <a href={l.url} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 px-4 py-4 hover:bg-slate-50 transition-colors">
              <span className="text-sm font-medium text-slate-900">{l.name}</span>
              <span className="text-xs font-mono text-slate-500 shrink-0">{l.license}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
