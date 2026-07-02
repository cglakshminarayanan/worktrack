"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { useActivityHeadings } from "@/hooks/use-activity-headings";
import { useClients } from "@/hooks/use-clients";
import { createClient } from "@/lib/supabase/client";
import { FormInput } from "@/components/ui/form-input";
import { FormTextarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { ClientFormModal } from "@/components/shared/client-form-modal";
import type { Tables } from "@/types/database";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function minDate90() {
  const d = new Date();
  d.setDate(d.getDate() - 90);
  return d.toISOString().slice(0, 10);
}

export default function NewActivityPage() {
  const { profile, loading: sessionLoading } = useSessionProfile();
  const { headings, reload: reloadHeadings } = useActivityHeadings(profile?.org_id);
  const { clients, reload: reloadClients } = useClients(profile?.org_id);
  const supabase = createClient();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    date: todayISO(),
    headingMode: "existing" as "existing" | "new",
    headingId: "",
    newHeading: "",
    clientId: "",
    hours: "0",
    minutes: "0",
    summary: "",
  });
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleClientAdded = (client: Tables<"clients">) => {
    reloadClients();
    setForm((f) => ({ ...f, clientId: client.id }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const headingName = form.headingMode === "new" ? form.newHeading.trim() : headings.find((h) => h.id === form.headingId)?.name;
    if (!headingName) {
      setError("Please select or create a heading");
      return;
    }
    if (!form.summary.trim()) {
      setError("Summary is required");
      return;
    }
    setError("");
    setLoading(true);

    try {
      let headingId = form.headingId || null;
      if (form.headingMode === "new") {
        const { data: newHeading, error: headingError } = await supabase
          .from("activity_headings")
          .insert({ org_id: profile.org_id, name: headingName, created_by: profile.id })
          .select()
          .single();
        if (headingError) throw headingError;
        headingId = newHeading.id;
        reloadHeadings();
      }

      const client = clients.find((c) => c.id === form.clientId);
      const timeTaken = parseInt(form.hours || "0", 10) * 60 + parseInt(form.minutes || "0", 10);

      const { error: insertError } = await supabase.from("activities").insert({
        org_id: profile.org_id,
        profile_id: profile.id,
        profile_name_snapshot: profile.name,
        date: form.date,
        heading_id: headingId,
        heading_snapshot: headingName,
        client_id: client?.id ?? null,
        client_name_snapshot: client?.name ?? null,
        summary: form.summary.trim(),
        time_taken_minutes: timeTaken,
      });
      if (insertError) throw insertError;

      showToast("Activity logged.", "success");
      setForm({
        date: todayISO(),
        headingMode: "existing",
        headingId: "",
        newHeading: "",
        clientId: "",
        hours: "0",
        minutes: "0",
        summary: "",
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not log activity", "error");
    } finally {
      setLoading(false);
    }
  };

  if (sessionLoading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">New Activity</h1>
        <p className="mt-1 text-sm text-muted">Log a new piece of work. No approval required — this is an informational record.</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-xl rounded-2xl surface p-6 shadow-card">
        <div className="flex flex-col gap-5">
          <FormInput
            label="Date"
            type="date"
            value={form.date}
            min={minDate90()}
            max={todayISO()}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            required
          />

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Heading</span>
            <div className="flex gap-2 text-sm">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, headingMode: "existing" }))}
                className={`rounded-lg px-3 py-1.5 ${form.headingMode === "existing" ? "bg-stamp-500 text-ink-950" : "surface-sunken text-muted"}`}
              >
                Existing
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, headingMode: "new" }))}
                className={`rounded-lg px-3 py-1.5 ${form.headingMode === "new" ? "bg-stamp-500 text-ink-950" : "surface-sunken text-muted"}`}
              >
                New heading
              </button>
            </div>
            {form.headingMode === "existing" ? (
              <select
                value={form.headingId}
                onChange={(e) => setForm((f) => ({ ...f, headingId: e.target.value }))}
                className="focus-ring rounded-lg surface px-3.5 py-2.5 text-sm"
              >
                <option value="">Select heading…</option>
                {headings.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={form.newHeading}
                onChange={(e) => setForm((f) => ({ ...f, newHeading: e.target.value }))}
                placeholder="e.g. GST Return Filing"
                className="focus-ring rounded-lg surface px-3.5 py-2.5 text-sm placeholder:text-muted"
              />
            )}
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Client</span>
            <div className="flex gap-2">
              <select
                value={form.clientId}
                onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))}
                className="focus-ring flex-1 rounded-lg surface px-3.5 py-2.5 text-sm"
              >
                <option value="">No client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setClientModalOpen(true)}
                aria-label="Add client"
                className="focus-ring inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg surface hover:border-stamp-500 hover:text-stamp-500"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormInput
              label="Hours"
              type="number"
              min={0}
              value={form.hours}
              onChange={(e) => setForm((f) => ({ ...f, hours: e.target.value }))}
            />
            <FormInput
              label="Minutes"
              type="number"
              min={0}
              max={59}
              value={form.minutes}
              onChange={(e) => setForm((f) => ({ ...f, minutes: e.target.value }))}
            />
          </div>

          <FormTextarea
            label="Summary"
            value={form.summary}
            onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
            placeholder="What did you work on?"
            error={error}
          />

          <div className="flex justify-end">
            <Button type="submit" loading={loading}>
              Log Activity
            </Button>
          </div>
        </div>
      </form>

      {profile && (
        <ClientFormModal
          open={clientModalOpen}
          onClose={() => setClientModalOpen(false)}
          onSaved={handleClientAdded}
          orgId={profile.org_id}
          editClient={null}
        />
      )}
    </div>
  );
}
