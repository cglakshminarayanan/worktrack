"use client";

import { useEffect, useMemo, useState } from "react";
import { Trash2, ListChecks } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/form-fields";
import { useToast } from "@/components/toast-provider";
import { minutesToHHMM } from "@/lib/time-format";
import type { Tables } from "@/types/database";

export default function LogsActivitiesPage() {
  const { profile, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();
  const { showToast } = useToast();

  const [activities, setActivities] = useState<Tables<"activities">[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"view" | "delete">("view");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function load() {
      if (!profile) return;
      setLoading(true);
      const { data } = await supabase
        .from("activities")
        .select("*")
        .eq("org_id", profile.org_id)
        .eq("profile_id", profile.id)
        .eq("retained", false)
        .order("date", { ascending: false });
      setActivities(data ?? []);
      setLoading(false);
    }
    load();
  }, [profile, supabase]);

  const grouped = useMemo(() => {
    const map = new Map<string, Tables<"activities">[]>();
    for (const a of activities) {
      const list = map.get(a.heading_snapshot) ?? [];
      list.push(a);
      map.set(a.heading_snapshot, list);
    }
    return Array.from(map.entries());
  }, [activities]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDelete = async () => {
    if (selected.size === 0) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from("activities").delete().in("id", [...selected]);
      if (error) throw error;
      setActivities((prev) => prev.filter((a) => !selected.has(a.id)));
      setSelected(new Set());
      showToast("Selected activities deleted.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete activities", "error");
    } finally {
      setDeleting(false);
    }
  };

  if (sessionLoading || loading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Activities</h1>
          <p className="mt-1 text-sm text-muted">Your logged work, grouped by heading.</p>
        </div>
        <div className="flex items-center gap-3">
          {mode === "delete" && selected.size > 0 && (
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              <Trash2 size={15} />
              Delete {selected.size} selected
            </Button>
          )}
          <button
            onClick={() => {
              setMode((m) => (m === "view" ? "delete" : "view"));
              setSelected(new Set());
            }}
            className={`focus-ring rounded-lg px-3.5 py-2 text-sm font-medium ${
              mode === "delete" ? "bg-stamp-500 text-ink-950" : "surface hover:border-stamp-500 hover:text-stamp-500"
            }`}
          >
            {mode === "view" ? "Delete mode" : "Done"}
          </button>
        </div>
      </div>

      {grouped.length === 0 ? (
        <EmptyState icon={<ListChecks size={28} />} title="No activity logged yet" />
      ) : (
        <div className="flex flex-col gap-5">
          {grouped.map(([heading, items]) => (
            <div key={heading} className="overflow-hidden rounded-2xl surface shadow-card">
              <div className="surface-sunken px-5 py-3">
                <p className="font-display font-semibold">{heading}</p>
                <p className="text-xs text-muted">
                  {items.length} {items.length === 1 ? "entry" : "entries"} ·{" "}
                  {minutesToHHMM(items.reduce((s, a) => s + a.time_taken_minutes, 0))} total
                </p>
              </div>
              <table className="w-full text-left text-sm">
                <tbody className="divide-y">
                  {items.map((a) => (
                    <tr key={a.id}>
                      {mode === "delete" && (
                        <td className="w-10 px-5 py-3.5">
                          <input
                            type="checkbox"
                            checked={selected.has(a.id)}
                            onChange={() => toggleSelect(a.id)}
                            className="h-4 w-4 accent-stamp-500"
                          />
                        </td>
                      )}
                      <td className="px-5 py-3.5 font-mono text-xs">{a.date}</td>
                      <td className="px-5 py-3.5 text-muted">{a.client_name_snapshot ?? "—"}</td>
                      <td className="max-w-xs truncate px-5 py-3.5">{a.summary}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs">{minutesToHHMM(a.time_taken_minutes)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
