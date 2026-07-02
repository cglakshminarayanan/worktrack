"use client";

import { useState } from "react";
import { ListChecks } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { useActivityHeadings } from "@/hooks/use-activity-headings";
import { createClient } from "@/lib/supabase/client";
import { FormInput } from "@/components/ui/form-input";
import { FormTextarea, EmptyState } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function minDate90() {
  const d = new Date();
  d.setDate(d.getDate() - 90);
  return d.toISOString().slice(0, 10);
}

export default function ExistingActivityPage() {
  const { profile, loading: sessionLoading } = useSessionProfile();
  const { headings, loading: headingsLoading } = useActivityHeadings(profile?.org_id);
  const supabase = createClient();
  const { showToast } = useToast();

  const [form, setForm] = useState({ date: todayISO(), headingId: "", hours: "0", minutes: "0", summary: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const heading = headings.find((h) => h.id === form.headingId);
    if (!heading) {
      setError("Please select a heading");
      return;
    }
    if (!form.summary.trim()) {
      setError("Summary is required");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const timeTaken = parseInt(form.hours || "0", 10) * 60 + parseInt(form.minutes || "0", 10);
      const { error: insertError } = await supabase.from("activities").insert({
        org_id: profile.org_id,
        profile_id: profile.id,
        profile_name_snapshot: profile.name,
        date: form.date,
        heading_id: heading.id,
        heading_snapshot: heading.name,
        summary: form.summary.trim(),
        time_taken_minutes: timeTaken,
      });
      if (insertError) throw insertError;

      showToast("Activity logged.", "success");
      setForm({ date: todayISO(), headingId: "", hours: "0", minutes: "0", summary: "" });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not log activity", "error");
    } finally {
      setLoading(false);
    }
  };

  if (sessionLoading || headingsLoading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Existing Activity</h1>
        <p className="mt-1 text-sm text-muted">Log more time against a heading that's already been created.</p>
      </div>

      {headings.length === 0 ? (
        <EmptyState
          icon={<ListChecks size={28} />}
          title="No headings yet"
          description="Create your first heading from New Activity, then it'll be reusable here."
        />
      ) : (
        <form onSubmit={handleSubmit} className="max-w-xl rounded-2xl surface p-6 shadow-card">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="heading" className="text-sm font-medium">
                Heading
              </label>
              <select
                id="heading"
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
            </div>

            <FormInput
              label="Date"
              type="date"
              value={form.date}
              min={minDate90()}
              max={todayISO()}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              required
            />

            <div className="grid grid-cols-2 gap-4">
              <FormInput label="Hours" type="number" min={0} value={form.hours} onChange={(e) => setForm((f) => ({ ...f, hours: e.target.value }))} />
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
      )}
    </div>
  );
}
