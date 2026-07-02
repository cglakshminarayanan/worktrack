"use client";

import { useEffect, useState } from "react";
import { Plus, CalendarRange } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/form-fields";
import { NewRequestModal } from "@/components/employee/new-request-modal";
import type { Tables } from "@/types/database";

type Period = "week" | "month" | "quarter" | "year";
const PERIODS: { key: Period; label: string }[] = [
  { key: "week", label: "Weekly" },
  { key: "month", label: "Monthly" },
  { key: "quarter", label: "Quarterly" },
  { key: "year", label: "Yearly" },
];

function periodStart(period: Period): string {
  const now = new Date();
  const d = new Date(now);
  if (period === "week") {
    const day = d.getDay();
    d.setDate(d.getDate() - day);
  } else if (period === "month") {
    d.setDate(1);
  } else if (period === "quarter") {
    const q = Math.floor(d.getMonth() / 3);
    d.setMonth(q * 3, 1);
  } else {
    d.setMonth(0, 1);
  }
  return d.toISOString().slice(0, 10);
}

const TYPE_LABEL: Record<string, string> = { leave: "Leave", wfh: "Work From Home", manual: "Manual Correction" };

export default function LogsAttendancePage() {
  const { profile, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();

  const [period, setPeriod] = useState<Period>("month");
  const [summary, setSummary] = useState({ present: 0, absent: 0 });
  const [requests, setRequests] = useState<Tables<"attendance_requests">[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    async function load() {
      if (!profile) return;
      setLoading(true);
      const start = periodStart(period);
      const today = new Date().toISOString().slice(0, 10);

      const [{ data: attendance }, { data: reqData }] = await Promise.all([
        supabase.from("attendance").select("*").eq("org_id", profile.org_id).eq("profile_id", profile.id).gte("date", start).lte("date", today),
        supabase
          .from("attendance_requests")
          .select("*")
          .eq("org_id", profile.org_id)
          .eq("profile_id", profile.id)
          .order("created_at", { ascending: false }),
      ]);

      const present = (attendance ?? []).filter((a) => a.first_half_status === "present" || a.second_half_status === "present").length;
      const absent = (attendance ?? []).length - present;
      setSummary({ present, absent });
      setRequests(reqData ?? []);
      setLoading(false);
    }
    load();
  }, [period, profile, supabase]);

  const reloadRequests = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("attendance_requests")
      .select("*")
      .eq("org_id", profile.org_id)
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: false });
    setRequests(data ?? []);
  };

  if (sessionLoading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">My Attendance</h1>
          <p className="mt-1 text-sm text-muted">Summary of your attendance and your leave / WFH / correction requests.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={16} />
          New Request
        </Button>
      </div>

      <div className="flex gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`focus-ring rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              period === p.key ? "bg-stamp-500 text-ink-950" : "surface hover:border-stamp-500 hover:text-stamp-500"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl surface p-5 shadow-card">
            <p className="text-sm text-muted">Present Days</p>
            <p className="mt-2 font-display text-3xl font-bold text-signal-tealDark dark:text-signal-teal">{summary.present}</p>
          </div>
          <div className="rounded-2xl surface p-5 shadow-card">
            <p className="text-sm text-muted">Absent Days</p>
            <p className="mt-2 font-display text-3xl font-bold text-signal-rose">{summary.absent}</p>
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold">My Requests</h2>
        {requests.length === 0 ? (
          <EmptyState icon={<CalendarRange size={28} />} title="No requests submitted yet" />
        ) : (
          <div className="overflow-hidden rounded-2xl surface shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="surface-sunken text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Employer Note</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3.5">{TYPE_LABEL[r.request_type]}</td>
                    <td className="px-5 py-3.5 font-mono text-xs">{r.date}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={r.status === "approved" ? "success" : r.status === "rejected" ? "danger" : "warning"}>{r.status}</Badge>
                    </td>
                    <td className="max-w-xs truncate px-5 py-3.5 text-muted">{r.reviewer_note || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {profile && <NewRequestModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmitted={reloadRequests} profile={profile} />}
    </div>
  );
}
