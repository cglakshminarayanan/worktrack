"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/types/database";

export function useActivityHeadings(orgId: string | undefined) {
  const supabase = createClient();
  const [headings, setHeadings] = useState<Tables<"activity_headings">[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    const { data } = await supabase.from("activity_headings").select("*").eq("org_id", orgId).order("name");
    setHeadings(data ?? []);
    setLoading(false);
  }, [orgId, supabase]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { headings, loading, reload };
}
