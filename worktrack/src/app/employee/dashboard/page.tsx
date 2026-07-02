"use client";

import { CalendarCheck2, Clock3, ListChecks } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";

export default function EmployeeDashboardHome() {
  const { profile } = useSessionProfile();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Welcome{profile?.name ? `, ${profile.name.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {profile?.employee_code && <span className="font-mono text-xs">{profile.employee_code}</span>}
          {profile?.designation ? ` · ${profile.designation}` : ""}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Today's Attendance</span>
            <CalendarCheck2 size={18} className="text-signal-teal" />
          </div>
          <p className="mt-3 font-display text-lg font-bold">Not marked yet</p>
        </div>
        <div className="rounded-2xl surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Hours Logged Today</span>
            <Clock3 size={18} className="text-stamp-500" />
          </div>
          <p className="mt-3 font-mono text-lg font-bold">00:00</p>
        </div>
        <div className="rounded-2xl surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Activities This Week</span>
            <ListChecks size={18} className="text-signal-amberSoft" />
          </div>
          <p className="mt-3 font-display text-lg font-bold">0</p>
        </div>
      </div>

      <div className="rounded-2xl surface p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold">Getting started</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Attendance marking, activity logging, and request submission are being built out in the next phase — your
          account, session, and org context are already live.
        </p>
      </div>
    </div>
  );
}
