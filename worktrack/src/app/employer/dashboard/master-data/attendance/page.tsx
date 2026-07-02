"use client";

import { useEffect, useState } from "react";
import { Download, CalendarDays, MapPin, ShieldAlert } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/form-fields";
import { exportToExcel } from "@/lib/excel-export";
import { googleMapsUrl } from "@/lib/time-format";
import type { Tables } from "@/types/database";

type Tab = "monthly" | "date-wise";

function currentMonthValue() {
  return new Date().toISOString().slice(0, 7);
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

type MonthlyRow = { employee: Tables<"profiles">; present: number; absent: number };

export default function MasterDataAttendancePage() {
  const { profile, hasPermission, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();

  const [tab, setTab] = useState<Tab>("monthly");
  const [month, setMonth] = useState(currentMonthValue());
  const [date, setDate] = useState(todayISO());
  const [monthlyRows, setMonthlyRows] = useState<MonthlyRow[]>([]);
  const [dateRows, setDateRows] = useState<(Tables<"attendance"> & { name: string; employee_code: string | null })[]>([]);
  const [loading, setLoading] = useState(false);

  const canView = hasPermission("verify_attendance");

  useEffect(() => {
    if (!profile || !canView) return;
    setLoading(true);

    async function run() {
      if (tab === "monthly") {
        const [year, mon] = month.split("-").map(Number);
        const start = `${month}-01`;
        const end = new Date(year, mon, 0).toISOString().slice(0, 10);

        const [{ data: employees }, { data: attendance }] = await Promise.all([
          supabase.from("profiles").select("*").eq("org_id", profile!.org_id).eq("role", "employee").eq("is_active", true).order("name"),
          supabase.from("attendance").select("*").eq("org_id", profile!.org_id).gte("date", start).lte("date", end),
        ]);

        const rows: MonthlyRow[] = (employees ?? []).map((emp) => {
          const records = (attendance ?? []).filter((a) => a.profile_id === emp.id);
          const present = records.filter((r) => r.first_half_status === "present" || r.second_half_status === "present").length;
          const absent = records.length - present;
          return { employee: emp, present, absent };
        });
        setMonthlyRows(rows);
      } else {
        const { data } = await supabase
          .from("attendance")
          .select("*, profiles!attendance_profile_id_fkey(name, employee_code)")
          .eq("org_id", profile!.org_id)
          .eq("date", date);

        type Row = Tables<"attendance"> & { profiles: { name: string; employee_code: string | null } | null };
        const rows = ((data ?? []) as Row[]).map((r) => ({
          ...r,
          name: r.profiles?.name ?? "Unknown",
          employee_code: r.profiles?.employee_code ?? null,
        }));
        setDateRows(rows);
      }
      setLoading(false);
    }
    run();
  }, [tab, month, date, profile, canView, supabase]);

  const handleExport = () => {
    if (tab === "monthly") {
      exportToExcel(
        `attendance-monthly-${month}`,
        "Monthly Attendance",
        monthlyRows.map((r) => ({
          "Employee ID": r.employee.employee_code,
          Name: r.employee.name,
          "Present Days": r.present,
          "Absent Days": r.absent,
        }))
      );
    } else {
      exportToExcel(
        `attendance-${date}`,
        "Daily Attendance",
        dateRows.map((r) => ({
          "Employee ID": r.employee_code,
          Name: r.name,
          "First Half": r.first_half_status,
          "First Half Time": r.first_half_time ?? "",
          "Second Half": r.second_half_status,
          "Second Half Time": r.second_half_time ?? "",
          Source: r.source,
        }))
      );
    }
  };

  if (sessionLoading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }
  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl surface-sunken py-16 text-center">
        <ShieldAlert size={28} className="text-muted" />
        <p className="font-medium">You don't have permission to view the attendance sheet</p>
        <p className="max-w-sm text-sm text-muted">Ask your administrator for the Verify Attendance permission.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Attendance Sheet</h1>
          <p className="mt-1 text-sm text-muted">Monthly and day-wise attendance across your organization.</p>
        </div>
        <Button variant="secondary" onClick={handleExport} disabled={monthlyRows.length === 0 && dateRows.length === 0}>
          <Download size={15} />
          Export to Excel
        </Button>
      </div>

      <div className="flex gap-2 border-b">
        {(["monthly", "date-wise"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`focus-ring -mb-px border-b-2 px-4 py-2.5 text-sm font-medium capitalize transition-colors ${
              tab === t ? "border-stamp-500 text-stamp-500" : "border-transparent text-muted hover:text-current"
            }`}
          >
            {t === "monthly" ? "Monthly" : "Date-wise"}
          </button>
        ))}
      </div>

      {tab === "monthly" ? (
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="focus-ring w-full max-w-[200px] rounded-lg surface px-3.5 py-2.5 text-sm"
        />
      ) : (
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="focus-ring w-full max-w-[200px] rounded-lg surface px-3.5 py-2.5 text-sm"
        />
      )}

      {loading ? (
        <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>
      ) : tab === "monthly" ? (
        monthlyRows.length === 0 ? (
          <EmptyState icon={<CalendarDays size={28} />} title="No attendance data for this month" />
        ) : (
          <div className="overflow-hidden rounded-2xl surface shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="surface-sunken text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Employee ID</th>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Present Days</th>
                  <th className="px-5 py-3 font-medium">Absent Days</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {monthlyRows.map((r) => (
                  <tr key={r.employee.id}>
                    <td className="px-5 py-3.5 font-mono text-xs">{r.employee.employee_code}</td>
                    <td className="px-5 py-3.5 font-medium">{r.employee.name}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone="success">{r.present}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone="danger">{r.absent}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : dateRows.length === 0 ? (
        <EmptyState icon={<CalendarDays size={28} />} title="No attendance recorded for this date" />
      ) : (
        <div className="overflow-hidden rounded-2xl surface shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="surface-sunken text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Employee</th>
                <th className="px-5 py-3 font-medium">First Half</th>
                <th className="px-5 py-3 font-medium">Second Half</th>
                <th className="px-5 py-3 font-medium">Map</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {dateRows.map((r) => {
                const firstMap = googleMapsUrl(r.first_half_lat, r.first_half_lng);
                const secondMap = googleMapsUrl(r.second_half_lat, r.second_half_lng);
                return (
                  <tr key={r.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-medium">{r.name}</p>
                      <p className="font-mono text-[11px] text-muted">{r.employee_code}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={r.first_half_status === "present" ? "success" : r.first_half_status === "absent" ? "danger" : "neutral"}>
                        {r.first_half_status}
                      </Badge>
                      {r.first_half_time && (
                        <p className="mt-1 font-mono text-[11px] text-muted">{new Date(r.first_half_time).toLocaleTimeString()}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={r.second_half_status === "present" ? "success" : r.second_half_status === "absent" ? "danger" : "neutral"}>
                        {r.second_half_status}
                      </Badge>
                      {r.second_half_time && (
                        <p className="mt-1 font-mono text-[11px] text-muted">{new Date(r.second_half_time).toLocaleTimeString()}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-2">
                        {firstMap && (
                          <a
                            href={firstMap}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="focus-ring inline-flex items-center gap-1 rounded-lg surface-sunken px-2.5 py-1.5 text-xs hover:text-stamp-500"
                          >
                            <MapPin size={12} /> 1st
                          </a>
                        )}
                        {secondMap && (
                          <a
                            href={secondMap}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="focus-ring inline-flex items-center gap-1 rounded-lg surface-sunken px-2.5 py-1.5 text-xs hover:text-stamp-500"
                          >
                            <MapPin size={12} /> 2nd
                          </a>
                        )}
                        {!firstMap && !secondMap && <span className="text-xs text-muted">—</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
