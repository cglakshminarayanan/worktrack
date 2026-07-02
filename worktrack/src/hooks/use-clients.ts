"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/types/database";

export function useClients(orgId: string | undefined) {
  const supabase = createClient();
  const [clients, setClients] = useState<Tables<"clients">[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    const { data } = await supabase.from("clients").select("*").eq("org_id", orgId).is("deleted_at", null).order("name");
    setClients(data ?? []);
    setLoading(false);
  }, [orgId, supabase]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { clients, loading, reload };
}
