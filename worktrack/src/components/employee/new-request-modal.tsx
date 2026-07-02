"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { FormInput } from "@/components/ui/form-input";
import { FormSelect, FormTextarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { createClient } from "@/lib/supabase/client";
import { captureLocation } from "@/lib/geolocation";
import type { SessionProfile } from "@/types/app";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function NewRequestModal({
  open,
  onClose,
  onSubmitted,
  profile,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitted: () => void;
  profile: SessionProfile;
}) {
  const supabase = createClient();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    type: "leave" as "leave" | "wfh" | "manual",
    date: todayISO(),
    reason: "",
    locationText: "",
  });
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCapture = async () => {
    setCapturing(true);
    try {
      const loc = await captureLocation();
      setCoords(loc);
      showToast("Location captured.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not capture location", "error");
    } finally {
      setCapturing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.type === "manual" && !form.reason.trim()) {
      setError("A reason is required for manual attendance corrections");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { error: insertError } = await supabase.from("attendance_requests").insert({
        org_id: profile.org_id,
        profile_id: profile.id,
        profile_name_snapshot: profile.name,
        request_type: form.type,
        date: form.date,
        reason: form.reason.trim() || null,
        location_text: form.type === "manual" ? form.locationText.trim() || null : null,
        location_lat: coords?.lat ?? null,
        location_lng: coords?.lng ?? null,
      });
      if (insertError) throw insertError;

      showToast("Request submitted.", "success");
      setForm({ type: "leave", date: todayISO(), reason: "", locationText: "" });
      setCoords(null);
      onSubmitted();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not submit request", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New Request">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormSelect label="Request Type" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as typeof form.type }))}>
          <option value="leave">Leave</option>
          <option value="wfh">Work From Home</option>
          <option value="manual">Manual Attendance Correction</option>
        </FormSelect>

        <FormInput label="Date" type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} required />

        <FormTextarea
          label={form.type === "manual" ? "Reason (required)" : "Reason"}
          value={form.reason}
          onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
          error={error}
        />

        {form.type === "manual" && (
          <>
            <FormInput
              label="Approximate Location"
              value={form.locationText}
              onChange={(e) => setForm((f) => ({ ...f, locationText: e.target.value }))}
              placeholder="e.g. Client site, Andheri East"
            />
            <Button type="button" variant="secondary" onClick={handleCapture} loading={capturing}>
              <MapPin size={15} />
              {coords ? "Location captured" : "Capture GPS location"}
            </Button>
          </>
        )}

        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Submit Request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
