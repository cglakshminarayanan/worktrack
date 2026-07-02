"use client";

import { useEffect, useState } from "react";
import { Download, Users } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/form-fields";
import { exportToExcel } from "@/lib/excel-export";
import type { Tables } from "@/types/database";

export default function MasterDataEmployeeListPage() {
  const { profile, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();
  const [employees, setEmployees] = useState<Tables<"profiles">[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("org_id", profile.org_id)
      .eq("role", "employee")
      .order("employee_code")
      .then(({ data }) => {
        setEmployees(data ?? []);
        setLoading(false);
      });
  }, [profile, supabase]);

  const handleExport = () => {
    exportToExcel(
      "employee-list",
      "Employees",
      employees.map((e) => ({
        "Employee ID": e.employee_code,
        Name: e.name,
        Email: e.email,
        Designation: e.designation ?? "",
        Status: e.is_active ? "Active" : "Removed",
      }))
    );
  };

  const loadingAny = sessionLoading || loading;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Employee List</h1>
          <p className="mt-1 text-sm text-muted">View-only master record of all employees in your organization.</p>
        </div>
        <Button variant="secondary" onClick={handleExport} disabled={employees.length === 0}>
          <Download size={15} />
          Export to Excel
        </Button>
      </div>

      {loadingAny ? (
        <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>
      ) : employees.length === 0 ? (
        <EmptyState icon={<Users size={28} />} title="No employees on record" />
      ) : (
        <div className="overflow-hidden rounded-2xl surface shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="surface-sunken text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Employee ID</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Designation</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {employees.map((e) => (
                <tr key={e.id} className={!e.is_active ? "opacity-50" : ""}>
                  <td className="px-5 py-3.5 font-mono text-xs">{e.employee_code}</td>
                  <td className="px-5 py-3.5 font-medium">{e.name}</td>
                  <td className="px-5 py-3.5 text-muted">{e.email}</td>
                  <td className="px-5 py-3.5 text-muted">{e.designation || "—"}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={e.is_active ? "success" : "danger"}>{e.is_active ? "Active" : "Removed"}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
