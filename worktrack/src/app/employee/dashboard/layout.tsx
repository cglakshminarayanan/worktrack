"use client";

import { CalendarCheck2, ClipboardList, FileClock, ListChecks } from "lucide-react";
import { Sidebar, type NavEntry } from "@/components/layout/sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { useSessionProfile } from "@/hooks/use-session-profile";

const NAV: NavEntry[] = [
  {
    key: "attendance",
    label: "Attendance",
    icon: <CalendarCheck2 size={17} />,
    href: "/employee/dashboard/attendance",
  },
  {
    key: "activity",
    label: "Activity",
    icon: <ListChecks size={17} />,
    items: [
      { label: "Existing Activity", href: "/employee/dashboard/activity/existing" },
      { label: "New Activity", href: "/employee/dashboard/activity/new" },
    ],
  },
  {
    key: "logs",
    label: "Logs",
    icon: <FileClock size={17} />,
    items: [
      { label: "Activities", href: "/employee/dashboard/logs/activities" },
      { label: "Attendance", href: "/employee/dashboard/logs/attendance" },
      { label: "Client", href: "/employee/dashboard/logs/client" },
    ],
  },
];

export default function EmployeeDashboardLayout({ children }: { children: React.ReactNode }) {
  const { profile, organization, loading } = useSessionProfile();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <ClipboardList className="animate-pulse text-muted" size={28} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar entries={NAV} />
      <div className="flex flex-1 flex-col">
        <DashboardHeader profile={profile} organization={organization} portal="employee" />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
