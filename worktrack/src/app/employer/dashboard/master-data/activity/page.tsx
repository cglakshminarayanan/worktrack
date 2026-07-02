"use client";

import { useEffect, useState } from "react";
import { Download, ListChecks, ShieldAlert } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/form-fields";
import { exportToExcel } from "@/lib/excel-export";
import { minutesToHHMM } from "@/lib/time-format";
import type { Tables } from "@/types/database";

type Tab = "by-employee" | "by-date" | "missed" | "retained";
const TABS: { key: Tab; label: string }[] = [
  { key: "by-employee", label: "By Employee" },
  { key: "by-date", label: "By Date" },
  { key: "missed", label: "Missed Submissions" },
  { key: "retained", label: "Retained" },
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function MasterDataActivityPage() {
  const { profile, hasPermission, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();

  const [tab, setTab] = useState<Tab>("by-employee");
  const [employees, setEmployees] = useState<Tables<"profiles">[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [activities, setActivities] = useState<Tables<"activities">[]>([]);
  const [missedEmployees, setMissedEmployees] = useState<Tables<"profiles">[]>([]);
  const [loading, setLoading] = useState(false);

  const canView = hasPermission("verify_activity");
  const canRetain = hasPermission("retain_activity");

  useEffect(() => {
    if (!profile) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("org_id", profile.org_id)
      .eq("role", "employee")
      .eq("is_active", true)
      .order("name")
      .then(({ data }) => setEmployees(data ?? []));
  }, [profile, supabase]);

  useEffect(() => {
    if (!profile || !canView) return;
    setLoading(true);

    async function run() {
      if (tab === "by-employee") {
        if (!selectedEmployee) {
          setActivities([]);
          setLoading(false);
          return;
        }
        const { data } = await supabase
          .from("activities")
          .select("*")
          .eq("org_id", profile!.org_id)
          .eq("profile_id", selectedEmployee)
          .order("date", { ascending: false });
        setActivities(data ?? []);
      } else if (tab === "by-date") {
        const { data } = await supabase
          .from("activities")
          .select("*")
          .eq("org_id", profile!.org_id)
          .eq("date", selectedDate)
          .order("profile_name_snapshot");
        setActivities(data ?? []);
      } else if (tab === "missed") {
        const { data: dayActivities } = await supabase
          .from("activities")
          .select("profile_id")
          .eq("org_id", profile!.org_id)
          .eq("date", selectedDate);
        const submittedIds = new Set((dayActivities ?? []).map((a) => a.profile_id));
        setMissedEmployees(employees.filter((e) => !submittedIds.has(e.id)));
      } else if (tab === "retained") {
        const { data } = await supabase
          .from("activities")
          .select("*")
          .eq("org_id", profile!.org_id)
          .eq("retained", true)
          .order("date", { ascending: false });
        setActivities(data ?? []);
      }
      setLoading(false);
    }
    run();
  }, [tab, selectedEmployee, selectedDate, profile, employees, canView, supabase]);

  const toggleRetain = async (activity: Tables<"activities">) => {
    const { error } = await supabase.from("activities").update({ retained: !activity.retained }).eq("id", activity.id);
    if (!error) {
      setActivities((prev) =>
        tab === "retained"
          ? prev.filter((a) => a.id !== activity.id)
          : prev.map((a) => (a.id === activity.id ? { ...a, retained: !a.retained } : a))
      );
    }
  };

  const handleExport = () => {
    if (tab === "missed") {
      exportToExcel(
        `missed-activity-${selectedDate}`,
        "Missed Submissions",
        missedEmployees.map((e) => ({ "Employee ID": e.employee_code, Name: e.name, Date: selectedDate }))
      );
      return;
    }
    exportToExcel(
      `activity-${tab}`,
      "Activities",
      activities.map((a) => ({
        Date: a.date,
        Employee: a.profile_name_snapshot,
        Heading: a.heading_snapshot,
        Client: a.client_name_snapshot ?? "",
        Summary: a.summary,
        "Time Taken": minutesToHHMM(a.time_taken_minutes),
        Retained: a.retained ? "Yes" : "No",
      }))
    );
  };

  if (sessionLoading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }
  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl surface-sunken py-16 text-center">
        <ShieldAlert size={28} className="text-muted" />
        <p className="font-medium">You don't have permission to view employee activity</p>
        <p className="max-w-sm text-sm text-muted">Ask your administrator for the Verify Activity permission.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Employee Activity</h1>
          <p className="mt-1 text-sm text-muted">Review logged work across your organization.</p>
        </div>
        <Button variant="secondary" onClick={handleExport} disabled={activities.length === 0 && missedEmployees.length === 0}>
          <Download size={15} />
          Export to Excel
        </Button>
      </div>

      <div className="flex gap-2 border-b">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`focus-ring -mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t.key ? "border-stamp-500 text-stamp-500" : "border-transparent text-muted hover:text-current"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-4">
        {tab === "by-employee" && (
          <select
            value={selectedEmployee}
            onChange={(e) => setSelectedEmployee(e.target.value)}
            className="focus-ring w-full max-w-xs rounded-lg surface px-3.5 py-2.5 text-sm"
          >
            <option value="">Select employee…</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} · {e.employee_code}
              </option>
            ))}
          </select>
        )}
        {(tab === "by-date" || tab === "missed") && (
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="focus-ring rounded-lg surface px-3.5 py-2.5 text-sm"
          />
        )}
      </div>

      {loading ? (
        <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>
      ) : tab === "missed" ? (
        missedEmployees.length === 0 ? (
          <EmptyState icon={<ListChecks size={28} />} title="Everyone submitted activity for this date" />
        ) : (
          <div className="overflow-hidden rounded-2xl surface shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="surface-sunken text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Employee ID</th>
                  <th className="px-5 py-3 font-medium">Name</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {missedEmployees.map((e) => (
                  <tr key={e.id}>
                    <td className="px-5 py-3.5 font-mono text-xs">{e.employee_code}</td>
                    <td className="px-5 py-3.5 font-medium">{e.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : activities.length === 0 ? (
        <EmptyState
          icon={<ListChecks size={28} />}
          title={tab === "by-employee" && !selectedEmployee ? "Select an employee to view activity" : "No activity found"}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl surface shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="surface-sunken text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Employee</th>
                <th className="px-5 py-3 font-medium">Heading</th>
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Summary</th>
                <th className="px-5 py-3 font-medium">Time</th>
                {canRetain && <th className="px-5 py-3 font-medium text-right">Retain</th>}
              </tr>
            </thead>
            <tbody className="divide-y">
              {activities.map((a) => (
                <tr key={a.id}>
                  <td className="px-5 py-3.5 font-mono text-xs">{a.date}</td>
                  <td className="px-5 py-3.5 font-medium">{a.profile_name_snapshot}</td>
                  <td className="px-5 py-3.5">{a.heading_snapshot}</td>
                  <td className="px-5 py-3.5 text-muted">{a.client_name_snapshot ?? "—"}</td>
                  <td className="max-w-xs truncate px-5 py-3.5 text-muted">{a.summary}</td>
                  <td className="px-5 py-3.5 font-mono text-xs">{minutesToHHMM(a.time_taken_minutes)}</td>
                  {canRetain && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => toggleRetain(a)}
                        className={`focus-ring rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          a.retained ? "bg-signal-teal/15 text-signal-tealDark" : "surface-sunken text-muted hover:text-stamp-500"
                        }`}
                      >
                        {a.retained ? "Retained" : "Retain"}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
