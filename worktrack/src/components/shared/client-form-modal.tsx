"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { FormInput } from "@/components/ui/form-input";
import { FormSelect } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { createClient } from "@/lib/supabase/client";
import type { Enums, Tables } from "@/types/database";

const CLIENT_TYPES: Enums<"client_type">[] = [
  "Individual",
  "HUF",
  "Partnership",
  "LLP",
  "Domestic Company",
  "Foreign Company",
  "AOP",
  "BOI",
  "Others",
];

export function ClientFormModal({
  open,
  onClose,
  onSaved,
  orgId,
  editClient,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (client: Tables<"clients">) => void;
  orgId: string;
  editClient: Tables<"clients"> | null;
}) {
  const supabase = createClient();
  const { showToast } = useToast();
  const isEdit = !!editClient;

  const [form, setForm] = useState({
    name: "",
    clientType: "Individual" as Enums<"client_type">,
    pan: "",
    gstin: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (editClient) {
      setForm({
        name: editClient.name,
        clientType: editClient.client_type,
        pan: editClient.pan ?? "",
        gstin: editClient.gstin ?? "",
        address: editClient.address ?? "",
      });
    } else {
      setForm({ name: "", clientType: "Individual", pan: "", gstin: "", address: "" });
    }
    setError("");
  }, [open, editClient]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Client name is required");
      return;
    }
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (isEdit && editClient) {
        const { data, error: updateError } = await supabase
          .from("clients")
          .update({
            name: form.name,
            client_type: form.clientType,
            pan: form.pan || null,
            gstin: form.gstin || null,
            address: form.address || null,
            updated_by: user?.id,
          })
          .eq("id", editClient.id)
          .select()
          .single();
        if (updateError) throw updateError;
        showToast("Client updated.", "success");
        onSaved(data);
      } else {
        const { data, error: insertError } = await supabase
          .from("clients")
          .insert({
            org_id: orgId,
            name: form.name,
            client_type: form.clientType,
            pan: form.pan || null,
            gstin: form.gstin || null,
            address: form.address || null,
            created_by: user?.id,
          })
          .select()
          .single();
        if (insertError) throw insertError;
        showToast("Client added.", "success");
        onSaved(data);
      }
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save client", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit Client" : "Add Client"}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormInput
          label="Client Name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          error={error}
          required
        />
        <FormSelect
          label="Client Type"
          value={form.clientType}
          onChange={(e) => setForm((f) => ({ ...f, clientType: e.target.value as Enums<"client_type"> }))}
        >
          {CLIENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </FormSelect>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput label="PAN" value={form.pan} onChange={(e) => setForm((f) => ({ ...f, pan: e.target.value.toUpperCase() }))} />
          <FormInput label="GSTIN" value={form.gstin} onChange={(e) => setForm((f) => ({ ...f, gstin: e.target.value.toUpperCase() }))} />
        </div>
        <FormInput label="Address" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {isEdit ? "Save Changes" : "Add Client"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
