"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { SessionProfile } from "@/types/app";
import type { Tables } from "@/types/database";

export function useSessionProfile() {
  const supabase = createClient();
  const [profile, setProfile] = useState<SessionProfile | null>(null);
  const [organization, setOrganization] = useState<Tables<"organizations"> | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }

      const { data: profileRow } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (!profileRow || !active) {
        setLoading(false);
        return;
      }

      const [{ data: orgRow }, { data: permRows }] = await Promise.all([
        supabase.from("organizations").select("*").eq("id", profileRow.org_id).single(),
        supabase.from("employee_permissions").select("permission_key").eq("profile_id", user.id),
      ]);

      if (!active) return;
      setProfile(profileRow);
      setOrganization(orgRow ?? null);
      setPermissions((permRows ?? []).map((p) => p.permission_key));
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [supabase]);

  const hasPermission = (key: string) => profile?.role === "employer" || permissions.includes(key);

  return { profile, organization, permissions, hasPermission, loading };
}
