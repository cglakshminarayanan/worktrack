"use client";

import { useEffect, useState } from "react";
import { History, ShieldAlert } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/form-fields";
import type { Tables } from "@/types/database";

const TABLE_LABEL: Record<string, string> = {
  clients: "Client",
  profiles: "Employee Record",
  organizations: "Organization Settings",
  employee_permissions: "Permissions",
  attendance_requests: "Attendance Correction",
};

const ACTION_TONE: Record<string, "success" | "accent" | "danger"> = {
  created: "success",
  updated: "accent",
  deleted: "danger",
};

export default function AuditTrailPage() {
  const { profile, hasPermission, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();
  const [logs, setLogs] = useState<Tables<"audit_log">[]>([]);
  const [tableFilter, setTableFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const canView = hasPermission("org_settings") || hasPermission("modify_employee") || hasPermission("verify_attendance");

  useEffect(() => {
    if (!profile || !canView) return;
    supabase
      .from("audit_log")
      .select("*")
      .eq("org_id", profile.org_id)
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data }) => {
        setLogs(data ?? []);
        setLoading(false);
      });
  }, [profile, canView, supabase]);

  const filtered = tableFilter === "all" ? logs : logs.filter((l) => l.table_name === tableFilter);

  if (sessionLoading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }
  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl surface-sunken py-16 text-center">
        <ShieldAlert size={28} className="text-muted" />
        <p className="font-medium">You don't have permission to view the audit trail</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Audit Trail</h1>
        <p className="mt-1 text-sm text-muted">A record of who changed what, and when, across your organization.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", ...Object.keys(TABLE_LABEL)].map((t) => (
          <button
            key={t}
            onClick={() => setTableFilter(t)}
            className={`focus-ring rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
              tableFilter === t ? "bg-stamp-500 text-ink-950" : "surface-sunken text-muted hover:text-stamp-500"
            }`}
          >
            {t === "all" ? "All" : TABLE_LABEL[t]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<History size={28} />} title="No audit events recorded yet" />
      ) : (
        <div className="overflow-hidden rounded-2xl surface shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="surface-sunken text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">When</th>
                <th className="px-5 py-3 font-medium">Record</th>
                <th className="px-5 py-3 font-medium">Action</th>
                <th className="px-5 py-3 font-medium">By</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-muted">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5">{TABLE_LABEL[log.table_name] ?? log.table_name}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={ACTION_TONE[log.action] ?? "neutral"}>{log.action}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-muted">{log.performed_by_name ?? "System"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
