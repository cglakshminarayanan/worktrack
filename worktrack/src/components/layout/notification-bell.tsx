"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";

const TYPE_ICON_TONE: Record<string, string> = {
  request_approved: "bg-signal-teal",
  request_rejected: "bg-signal-rose",
  authorization_granted: "bg-stamp-500",
  manual_correction_approved: "bg-signal-teal",
  manual_correction_rejected: "bg-signal-rose",
};

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function NotificationBell({ profileId }: { profileId: string | undefined }) {
  const { notifications, loading, unreadCount, markRead, markAllRead } = useNotifications(profileId);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="focus-ring relative inline-flex h-9 w-9 items-center justify-center rounded-full surface text-muted hover:text-stamp-500"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-signal-rose px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="animate-punch-in absolute right-0 mt-2 w-80 overflow-hidden rounded-xl surface shadow-card">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="focus-ring flex items-center gap-1 rounded text-xs font-medium text-stamp-500 hover:underline">
                <CheckCheck size={13} />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <p className="p-6 text-center text-sm text-muted">Loading…</p>
            ) : notifications.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted">No notifications yet</p>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => !n.is_read && markRead(n.id)}
                  className={`flex w-full gap-3 border-b px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-ink-900/5 dark:hover:bg-white/5 ${
                    !n.is_read ? "bg-stamp-500/5" : ""
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.is_read ? "bg-transparent" : TYPE_ICON_TONE[n.type] ?? "bg-stamp-500"}`}
                  />
                  <div className="flex-1">
                    <p className="text-sm leading-snug">{n.message}</p>
                    <p className="mt-1 text-xs text-muted">{timeAgo(n.created_at)}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
