"use client";

import { useEffect, useState } from "react";
import { api, type AppNotification } from "@/lib/api/client";
import { Check, Bell } from "lucide-react";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getNotifications().then((n) => { setNotifications(n || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  async function markAllRead() {
    try {
      await api.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch { /* ignore */ }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-serif">Notifications</h1>
        {notifications.some((n) => !n.isRead) && (
          <button onClick={markAllRead} className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
            <Check size={14} /> Mark all read
          </button>
        )}
      </div>

      {loading && (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}</div>
      )}

      {!loading && notifications.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4"><Bell size={24} className="text-slate-400" /></div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No notifications</h3>
          <p className="text-sm text-slate-500">You&apos;re all caught up!</p>
        </div>
      )}

      {!loading && notifications.length > 0 && (
        <div className="space-y-1">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`flex items-start gap-4 p-4 rounded-xl transition-colors ${
                !notif.isRead ? "bg-blue-50/50" : "hover:bg-slate-50"
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!notif.isRead ? "font-semibold text-slate-900" : "text-slate-700"}`}>
                  {notif.title}
                </p>
                {notif.body && <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{notif.body}</p>}
                <p className="text-[11px] text-slate-400 mt-1">
                  {new Date(notif.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
              {!notif.isRead && <div className="w-2.5 h-2.5 rounded-full bg-blue-500 mt-2 shrink-0" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
