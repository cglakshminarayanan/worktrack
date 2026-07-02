"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { FormInput } from "@/components/ui/form-input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { createClient } from "@/lib/supabase/client";
import { generateNextEmployeeCode } from "@/lib/employee-code";
import type { RosterEntry } from "@/hooks/use-employee-roster";

export function EmployeeFormModal({
  open,
  onClose,
  onSaved,
  orgId,
  orgCode,
  editEntry,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  orgId: string;
  orgCode: string;
  editEntry: RosterEntry | null;
}) {
  const supabase = createClient();
  const { showToast } = useToast();
  const isEdit = !!editEntry;
  const isEditingClaimedProfile = editEntry?.kind === "profile";

  const [form, setForm] = useState({ name: "", email: "", designation: "", employeeCode: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (editEntry) {
      setForm({
        name: editEntry.data.name,
        email: editEntry.data.email,
        designation: editEntry.data.designation ?? "",
        employeeCode: editEntry.data.employee_code ?? "",
      });
    } else {
      setForm({ name: "", email: "", designation: "", employeeCode: "" });
    }
    setErrors({});
  }, [open, editEntry]);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Required";
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Valid email required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (isEdit && editEntry) {
        if (isEditingClaimedProfile) {
          const { error } = await supabase
            .from("profiles")
            .update({ name: form.name, designation: form.designation || null })
            .eq("id", editEntry.data.id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("pending_employees")
            .update({ name: form.name, email: form.email, designation: form.designation || null })
            .eq("id", editEntry.data.id);
          if (error) throw error;
        }
        showToast("Employee updated.", "success");
      } else {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        let code = await generateNextEmployeeCode(supabase, orgId, orgCode);
        let insertError = null;
        // Retry once on a rare code collision (unique constraint on org_id+employee_code).
        for (let attempt = 0; attempt < 2; attempt++) {
          const { error } = await supabase.from("pending_employees").insert({
            org_id: orgId,
            employee_code: code,
            name: form.name,
            email: form.email,
            designation: form.designation || null,
            created_by: user?.id ?? null,
          });
          insertError = error;
          if (!error) break;
          if (error.code === "23505") {
            const num = parseInt(code.split("EMP")[1] ?? "0", 10) + 1;
            code = `${orgCode}-EMP${String(num).padStart(3, "0")}`;
            continue;
          }
          break;
        }
        if (insertError) throw insertError;
        showToast(`Employee invited as ${code}. They can activate using their email.`, "success");
      }
      onSaved();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save employee", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Employee" : "Add Employee"}
      subtitle={
        isEdit
          ? isEditingClaimedProfile
            ? "This employee has already activated their account."
            : "This invite hasn't been activated yet."
          : "They'll activate their account using this email address."
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormInput label="Full Name" value={form.name} onChange={update("name")} error={errors.name} required />
        <FormInput
          label="Email"
          type="email"
          value={form.email}
          onChange={update("email")}
          error={errors.email}
          disabled={isEditingClaimedProfile}
          hint={isEditingClaimedProfile ? "Email can't be changed once an account is activated" : undefined}
          required
        />
        <FormInput label="Designation" value={form.designation} onChange={update("designation")} placeholder="e.g. Associate" />
        {isEdit && (
          <FormInput label="Employee ID" value={form.employeeCode} disabled hint="System-generated, internal use only" />
        )}
        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {isEdit ? "Save Changes" : "Add Employee"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
