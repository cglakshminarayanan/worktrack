"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/types/database";

export type RosterEntry =
  | { kind: "profile"; data: Tables<"profiles"> }
  | { kind: "pending"; data: Tables<"pending_employees"> };

export function useEmployeeRoster(orgId: string | undefined) {
  const supabase = createClient();
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    const [{ data: profiles }, { data: pending }] = await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("org_id", orgId)
        .eq("role", "employee")
        .order("created_at", { ascending: false }),
      supabase
        .from("pending_employees")
        .select("*")
        .eq("org_id", orgId)
        .eq("claimed", false)
        .order("created_at", { ascending: false }),
    ]);

    const entries: RosterEntry[] = [
      ...((profiles ?? []).map((p) => ({ kind: "profile" as const, data: p }))),
      ...((pending ?? []).map((p) => ({ kind: "pending" as const, data: p }))),
    ];
    setRoster(entries);
    setLoading(false);
  }, [orgId, supabase]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { roster, loading, reload };
}
