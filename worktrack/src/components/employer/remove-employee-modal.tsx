"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { createClient } from "@/lib/supabase/client";
import type { RosterEntry } from "@/hooks/use-employee-roster";

export function RemoveEmployeeModal({
  open,
  onClose,
  onRemoved,
  entry,
}: {
  open: boolean;
  onClose: () => void;
  onRemoved: () => void;
  entry: RosterEntry | null;
}) {
  const supabase = createClient();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  if (!entry) return null;
  const isClaimed = entry.kind === "profile";

  const handleConfirm = async () => {
    setLoading(true);
    try {
      if (isClaimed) {
        const { error } = await supabase
          .from("profiles")
          .update({ is_active: false, deleted_at: new Date().toISOString() })
          .eq("id", entry.data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("pending_employees").delete().eq("id", entry.data.id);
        if (error) throw error;
      }
      showToast("Employee removed.", "success");
      onRemoved();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not remove employee", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Remove employee" width="max-w-sm">
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-lg bg-signal-rose/10 p-3.5">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-signal-rose" />
          <p className="text-sm">
            Remove <strong>{entry.data.name}</strong>?{" "}
            {isClaimed
              ? "Their account will be deactivated and they won't be able to sign in. All historical attendance, activity, and audit records are preserved."
              : "This invite hasn't been activated yet and will be deleted permanently."}
          </p>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" loading={loading} onClick={handleConfirm}>
            Remove
          </Button>
        </div>
      </div>
    </Modal>
  );
}
