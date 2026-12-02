"use client";

import { useAuth } from "@/lib/auth/AuthContext";

export function SidebarUserInfo() {
  const { profile } = useAuth();
  const name = profile?.displayName || profile?.username || "User";
  const handle = profile?.username ? `@${profile.username}` : profile?.email || "";

  return (
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold text-slate-900 truncate">{name}</p>
      {handle && <p className="text-xs text-slate-500 truncate">{handle}</p>}
    </div>
  );
}
