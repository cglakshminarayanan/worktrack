"use client";

import { useState } from "react";
import { Plus, UserRound, Pencil, Trash2 } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { useEmployeeRoster, type RosterEntry } from "@/hooks/use-employee-roster";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/form-fields";
import { EmployeeFormModal } from "@/components/employer/employee-form-modal";
import { RemoveEmployeeModal } from "@/components/employer/remove-employee-modal";

export default function ManageEmployeesPage() {
  const { profile, organization, hasPermission, loading: sessionLoading } = useSessionProfile();
  const { roster, loading: rosterLoading, reload } = useEmployeeRoster(profile?.org_id);

  const [formOpen, setFormOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<RosterEntry | null>(null);
  const [removeEntry, setRemoveEntry] = useState<RosterEntry | null>(null);

  const canAdd = hasPermission("add_employee");
  const canModify = hasPermission("modify_employee");
  const canRemove = hasPermission("remove_employee");

  const openAdd = () => {
    setEditEntry(null);
    setFormOpen(true);
  };
  const openEdit = (entry: RosterEntry) => {
    setEditEntry(entry);
    setFormOpen(true);
  };

  const loading = sessionLoading || rosterLoading;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Employees</h1>
          <p className="mt-1 text-sm text-muted">Add, edit, and manage employee accounts for your organization.</p>
        </div>
        {canAdd && (
          <Button onClick={openAdd}>
            <Plus size={16} />
            Add Employee
          </Button>
        )}
      </div>

      {loading ? (
        <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading employees…</div>
      ) : roster.length === 0 ? (
        <EmptyState
          icon={<UserRound size={28} />}
          title="No employees yet"
          description="Add your first employee to get started. They'll receive access instructions at the email you provide."
        />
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
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {roster.map((entry) => {
                const inactive = entry.kind === "profile" && !entry.data.is_active;
                return (
                  <tr key={entry.data.id} className={inactive ? "opacity-50" : ""}>
                    <td className="px-5 py-3.5 font-mono text-xs">{entry.data.employee_code}</td>
                    <td className="px-5 py-3.5 font-medium">{entry.data.name}</td>
                    <td className="px-5 py-3.5 text-muted">{entry.data.email}</td>
                    <td className="px-5 py-3.5 text-muted">{entry.data.designation || "—"}</td>
                    <td className="px-5 py-3.5">
                      {inactive ? (
                        <Badge tone="danger">Removed</Badge>
                      ) : entry.kind === "profile" ? (
                        <Badge tone="success">Active</Badge>
                      ) : (
                        <Badge tone="warning">Invited</Badge>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        {canModify && !inactive && (
                          <button
                            onClick={() => openEdit(entry)}
                            aria-label="Edit employee"
                            className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-ink-900/5 hover:text-stamp-500 dark:hover:bg-white/5"
                          >
                            <Pencil size={14} />
                          </button>
                        )}
                        {canRemove && !inactive && (
                          <button
                            onClick={() => setRemoveEntry(entry)}
                            aria-label="Remove employee"
                            className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-signal-rose/10 hover:text-signal-rose"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {profile && organization && (
        <EmployeeFormModal
          open={formOpen}
          onClose={() => setFormOpen(false)}
          onSaved={reload}
          orgId={profile.org_id}
          orgCode={organization.org_code}
          editEntry={editEntry}
        />
      )}
      <RemoveEmployeeModal
        open={!!removeEntry}
        onClose={() => setRemoveEntry(null)}
        onRemoved={reload}
        entry={removeEntry}
      />
    </div>
  );
}
