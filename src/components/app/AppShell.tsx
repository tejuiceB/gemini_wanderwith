"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, Bot, CalendarDays, Home, Inbox, Map, Mic, Users, User, WalletCards, type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { CreateMenu } from "./CreateMenu";
import { env } from "@/lib/env";

const NAV: Array<{ href: string; label: string; icon: LucideIcon }> = [
  { href: "/app", label: "Dashboard", icon: Home },
  { href: "/app/inbox", label: "CRM inbox", icon: Inbox },
  { href: "/app/groups", label: "Trips & groups", icon: Users },
  { href: "/app/bookings", label: "Bookings & vendors", icon: WalletCards },
  { href: "/app/activity", label: "Approvals & audit", icon: Activity },
  { href: "/app/ai", label: "Mochi command", icon: Bot },
  { href: "/app/trips", label: "Personal trip planner", icon: Map },
];

const MOBILE_NAV: Array<{ href: string; label: string; icon: LucideIcon }> = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/inbox", label: "Inbox", icon: Inbox },
  { href: "/app/groups", label: "Groups", icon: Users },
  { href: "/app/bookings", label: "Bookings", icon: CalendarDays },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/app" ? pathname === "/app" : pathname.startsWith(href);
}

/** App shell: desktop sidebar plus responsive mobile navigation. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/app";
  const { profile } = useAuth();

  const isFullScreenMap = pathname.includes("/map");

  if (isFullScreenMap) {
    return <div className="min-h-screen w-full bg-slate-900 overflow-hidden">{children}</div>;
  }

  const name = profile?.displayName || profile?.agencyName || profile?.username || "Your profile";

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex lg:w-[260px] xl:w-[280px] flex-col bg-white border-r border-slate-200/80 fixed inset-y-0 left-0 z-40">
        <Link href="/app" className="flex items-center gap-2.5 px-6 py-5 border-b border-slate-100">
          <span className="relative w-9 h-9 rounded-xl overflow-hidden shadow-xs">
            <Image src="/logo.png" alt="WanderWith" fill className="object-contain" />
          </span>
          <span className="text-[17px] font-extrabold tracking-tight text-slate-900">WanderWith</span>
        </Link>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all ${
                  active
                    ? "bg-slate-900/[0.05] text-slate-900 font-semibold"
                    : "text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.25 : 1.9} />
                <span className="flex-1">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-4 pb-4">
          <CreateMenu variant="sidebar" />
        </div>

        <div className="flex items-center gap-3 px-5 py-4 border-t border-slate-100">
          <ShellAvatar url={profile?.avatarUrl} name={name} size={36} />
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-semibold text-slate-900 truncate">{name}</span>
            <span className="block text-xs text-slate-500 truncate">Local demo mode</span>
          </span>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 lg:pl-[260px] xl:pl-[280px] min-w-0">
        {/* Mobile top bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-2 flex items-center justify-between">
          <Link href="/app" className="flex items-center gap-2">
            <span className="relative w-6 h-6 rounded-lg overflow-hidden">
              <Image src="/logo.png" alt="WanderWith" fill className="object-contain" />
            </span>
            <span className="text-sm font-bold text-slate-900">WanderWith</span>
          </Link>
          <Link href="/app/ai" aria-label="Start a Mochi command" className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800">
            <Mic size={15} /> Mochi
          </Link>
        </header>

        <main className="min-h-screen">{children}</main>

        {/* Mobile bottom navigation */}
        <nav
          aria-label="Primary"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 px-2 py-2 flex items-center justify-around safe-area-pb"
        >
          {MOBILE_NAV.slice(0, 2).map(({ href, label, icon: Icon }) => (
            <MobileItem key={href} href={href} label={label} Icon={Icon} active={isActive(pathname, href)} />
          ))}
          <Link href="/app/ai" aria-label="Start a voice command" aria-current={isActive(pathname, "/app/ai") ? "page" : undefined} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blue-700 text-white shadow-lg shadow-blue-900/20 transition hover:bg-blue-800 active:scale-95">
            <Mic size={21} />
          </Link>
          {MOBILE_NAV.slice(2).map(({ href, label, icon: Icon }) => (
            <MobileItem key={href} href={href} label={label} Icon={Icon} active={isActive(pathname, href)} />
          ))}
        </nav>
      </div>
    </div>
  );
}

function MobileItem({ href, label, Icon, active }: { href: string; label: string; Icon: LucideIcon; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors min-w-[56px] ${
        active ? "text-slate-900" : "text-slate-400"
      }`}
    >
      <Icon size={20} strokeWidth={active ? 2.25 : 1.9} />
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
}

function ShellAvatar({ url, name, size }: { url?: string | null; name: string; size: number }) {
  if (url) {
    return (
      <img
        src={env.resolveMediaUrl(url)}
        alt={name}
        style={{ width: size, height: size }}
        className="rounded-full object-cover bg-slate-100 shrink-0"
      />
    );
  }
  return (
    <span
      style={{ width: size, height: size }}
      aria-hidden="true"
      className="rounded-full bg-slate-200 text-slate-500 grid place-items-center shrink-0"
    >
      <User size={Math.round(size * 0.5)} strokeWidth={1.9} />
    </span>
  );
}
