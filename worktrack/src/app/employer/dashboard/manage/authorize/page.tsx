"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/form-fields";
import { useToast } from "@/components/toast-provider";
import { PERMISSIONS, PERMANENT_CLIENT_PERMISSIONS, type PermissionKey } from "@/types/app";
import type { Tables } from "@/types/database";

export default function ManageAuthorizePage() {
  const { profile, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();
  const { showToast } = useToast();

  const [employees, setEmployees] = useState<Tables<"profiles">[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [granted, setGranted] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("org_id", profile.org_id)
      .eq("role", "employee")
      .eq("is_active", true)
      .order("name")
      .then(({ data }) => {
        setEmployees(data ?? []);
        setLoading(false);
      });
  }, [profile, supabase]);

  useEffect(() => {
    if (!selectedId) {
      setGranted(new Set());
      return;
    }
    supabase
      .from("employee_permissions")
      .select("permission_key")
      .eq("profile_id", selectedId)
      .then(({ data }) => setGranted(new Set((data ?? []).map((p) => p.permission_key))));
  }, [selectedId, supabase]);

  const togglePermission = (key: PermissionKey) => {
    setGranted((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSave = async () => {
    if (!profile || !selectedId) return;
    setSaving(true);
    try {
      const { data: existing } = await supabase
        .from("employee_permissions")
        .select("id, permission_key")
        .eq("profile_id", selectedId);

      const existingKeys = new Set((existing ?? []).map((e) => e.permission_key));
      const toAdd = [...granted].filter((k) => !existingKeys.has(k));
      const toRemove = (existing ?? []).filter((e) => !granted.has(e.permission_key));

      if (toAdd.length > 0) {
        const { error } = await supabase.from("employee_permissions").insert(
          toAdd.map((permission_key) => ({
            profile_id: selectedId,
            org_id: profile.org_id,
            permission_key,
            granted_by: profile.id,
          }))
        );
        if (error) throw error;
      }
      if (toRemove.length > 0) {
        const { error } = await supabase
          .from("employee_permissions")
          .delete()
          .in("id", toRemove.map((r) => r.id));
        if (error) throw error;
      }

      await supabase.from("notifications").insert({
        org_id: profile.org_id,
        profile_id: selectedId,
        type: "authorization_granted",
        message: "Your permissions were updated by your administrator.",
      });

      showToast("Permissions updated.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update permissions", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Authorize</h1>
        <p className="mt-1 text-sm text-muted">Delegate administrative powers to specific employees.</p>
      </div>

      {sessionLoading || loading ? (
        <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>
      ) : employees.length === 0 ? (
        <EmptyState icon={<ShieldCheck size={28} />} title="No employees to authorize" description="Add employees first from Manage > Employees." />
      ) : (
        <div className="rounded-2xl surface p-6 shadow-card">
          <div className="max-w-sm">
            <label htmlFor="employee-select" className="text-sm font-medium">
              Select Employee
            </label>
            <select
              id="employee-select"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="focus-ring mt-1.5 w-full rounded-lg surface px-3.5 py-2.5 text-sm"
            >
              <option value="">Choose an employee…</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} · {emp.employee_code}
                </option>
              ))}
            </select>
          </div>

          {selectedId && (
            <>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {(Object.entries(PERMISSIONS) as [PermissionKey, string][]).map(([key, label]) => (
                  <label
                    key={key}
                    className="focus-ring flex cursor-pointer items-start gap-3 rounded-lg surface-sunken p-3.5 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={granted.has(key)}
                      onChange={() => togglePermission(key)}
                      className="mt-0.5 h-4 w-4 accent-stamp-500"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="mt-6 border-t pt-5">
                <p className="mb-3 text-sm font-medium text-muted">Always granted (cannot be removed)</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {PERMANENT_CLIENT_PERMISSIONS.map((key) => (
                    <div key={key} className="flex items-center gap-3 rounded-lg surface-sunken p-3.5 text-sm opacity-70">
                      <input type="checkbox" checked disabled className="h-4 w-4 accent-stamp-500" />
                      <span className="capitalize">{key.replace("_", " ")}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button onClick={handleSave} loading={saving}>
                  Save Permissions
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
