"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/types/database";

export function useAttendanceRequests(orgId: string | undefined) {
  const supabase = createClient();
  const [requests, setRequests] = useState<Tables<"attendance_requests">[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    const { data } = await supabase
      .from("attendance_requests")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false });
    setRequests(data ?? []);
    setLoading(false);
  }, [orgId, supabase]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { requests, loading, reload };
}
