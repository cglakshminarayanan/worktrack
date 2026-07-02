"use client";

import { Users, Database, Trash2, ClipboardList } from "lucide-react";
import { Sidebar, type NavEntry } from "@/components/layout/sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { useSessionProfile } from "@/hooks/use-session-profile";

const NAV: NavEntry[] = [
  {
    key: "manage",
    label: "Manage",
    icon: <Users size={17} />,
    items: [
      { label: "Employees", href: "/employer/dashboard/manage/employees" },
      { label: "Leave / WFH Requests", href: "/employer/dashboard/manage/requests" },
      { label: "Authorize", href: "/employer/dashboard/manage/authorize" },
    ],
  },
  {
    key: "master-data",
    label: "Master Data",
    icon: <Database size={17} />,
    items: [
      { label: "Employee List", href: "/employer/dashboard/master-data/employees" },
      { label: "Employee Activity", href: "/employer/dashboard/master-data/activity" },
      { label: "Attendance Sheet", href: "/employer/dashboard/master-data/attendance" },
      { label: "Audit Trail", href: "/employer/dashboard/master-data/audit-trail" },
    ],
  },
  {
    key: "delete-account",
    label: "Delete Account",
    icon: <Trash2 size={17} />,
    href: "/employer/dashboard/delete-account",
  },
];

export default function EmployerDashboardLayout({ children }: { children: React.ReactNode }) {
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
        <DashboardHeader profile={profile} organization={organization} portal="employer" />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
