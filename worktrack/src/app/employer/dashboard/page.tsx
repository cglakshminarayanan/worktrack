"use client";

import { CalendarCheck2, ClipboardList, Users, FolderKanban } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";

const STAT_CARDS = [
  { label: "Active Employees", value: "—", icon: Users, tint: "text-stamp-500" },
  { label: "Present Today", value: "—", icon: CalendarCheck2, tint: "text-signal-teal" },
  { label: "Pending Requests", value: "—", icon: ClipboardList, tint: "text-signal-rose" },
  { label: "Clients on File", value: "—", icon: FolderKanban, tint: "text-signal-amberSoft" },
];

export default function EmployerDashboardHome() {
  const { profile } = useSessionProfile();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Welcome back{profile?.name ? `, ${profile.name.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-sm text-muted">Here's what's happening across your organization today.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_CARDS.map((card) => (
          <div key={card.label} className="rounded-2xl surface p-5 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">{card.label}</span>
              <card.icon size={18} className={card.tint} />
            </div>
            <p className="mt-3 font-display text-3xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold">Getting started</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          This is your organization's home base. Employee management, requests, permissions, master data, and
          settings are being built out in the next phases — the dashboard shell, navigation, authentication, and
          your live Supabase backend are already fully wired up.
        </p>
      </div>
    </div>
  );
}
