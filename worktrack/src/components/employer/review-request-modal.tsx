"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { FormTextarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/types/database";

const TYPE_LABEL: Record<string, string> = { leave: "Leave", wfh: "Work From Home", manual: "Manual Attendance Correction" };

export function ReviewRequestModal({
  open,
  onClose,
  onReviewed,
  request,
  orgId,
}: {
  open: boolean;
  onClose: () => void;
  onReviewed: () => void;
  request: Tables<"attendance_requests"> | null;
  orgId: string;
}) {
  const supabase = createClient();
  const { showToast } = useToast();
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState<"approved" | "rejected" | null>(null);
  const [error, setError] = useState("");

  if (!request) return null;

  const decide = async (decision: "approved" | "rejected") => {
    if (!note.trim()) {
      setError("A note is required when approving or rejecting a request.");
      return;
    }
    setError("");
    setLoading(decision);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error: updateError } = await supabase
        .from("attendance_requests")
        .update({
          status: decision,
          reviewer_id: user?.id,
          reviewer_note: note.trim(),
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", request.id);
      if (updateError) throw updateError;

      if (decision === "approved" && (request.request_type === "wfh" || request.request_type === "leave")) {
        const status = request.request_type === "wfh" ? "present" : "absent";
        const source = request.request_type === "wfh" ? "wfh_approved" : "self";
        await supabase.from("attendance").upsert(
          {
            org_id: orgId,
            profile_id: request.profile_id,
            date: request.date,
            first_half_status: status,
            second_half_status: status,
            source,
          },
          { onConflict: "org_id,profile_id,date" }
        );
      }
      if (decision === "approved" && request.request_type === "manual") {
        await supabase.from("attendance").upsert(
          {
            org_id: orgId,
            profile_id: request.profile_id,
            date: request.date,
            first_half_status: "present",
            second_half_status: "present",
            first_half_lat: request.location_lat,
            first_half_lng: request.location_lng,
            source: "manual_approved",
          },
          { onConflict: "org_id,profile_id,date" }
        );
      }

      await supabase.from("notifications").insert({
        org_id: orgId,
        profile_id: request.profile_id,
        type: decision === "approved" ? "request_approved" : "request_rejected",
        message: `Your ${TYPE_LABEL[request.request_type]} request for ${request.date} was ${decision}. Note: ${note.trim()}`,
      });

      showToast(`Request ${decision}.`, "success");
      setNote("");
      onReviewed();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update request", "error");
    } finally {
      setLoading(null);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Review request" subtitle={TYPE_LABEL[request.request_type]}>
      <div className="flex flex-col gap-4">
        <div className="rounded-lg surface-sunken p-3.5 text-sm">
          <p><span className="text-muted">Employee:</span> {request.profile_name_snapshot}</p>
          <p className="mt-1"><span className="text-muted">Date:</span> {request.date}</p>
          {request.reason && (
            <p className="mt-1"><span className="text-muted">Reason:</span> {request.reason}</p>
          )}
          {request.location_text && (
            <p className="mt-1"><span className="text-muted">Location:</span> {request.location_text}</p>
          )}
        </div>

        <FormTextarea
          label="Note (required)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a comment explaining your decision"
          error={error}
        />

        <div className="flex justify-end gap-3">
          <Button variant="danger" loading={loading === "rejected"} onClick={() => decide("rejected")}>
            <XCircle size={15} />
            Reject
          </Button>
          <Button loading={loading === "approved"} onClick={() => decide("approved")}>
            <CheckCircle2 size={15} />
            Approve
          </Button>
        </div>
      </div>
    </Modal>
  );
}
