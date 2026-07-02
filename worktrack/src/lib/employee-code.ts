import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export async function generateNextEmployeeCode(
  supabase: SupabaseClient<Database>,
  orgId: string,
  orgCode: string
): Promise<string> {
  const [{ count: profileCount }, { count: pendingCount }] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    supabase.from("pending_employees").select("id", { count: "exact", head: true }).eq("org_id", orgId),
  ]);

  // profileCount includes the employer's own row (no employee_code), so this
  // is a safe over-estimate that guarantees uniqueness; the unique constraint
  // on (org_id, employee_code) is the real safety net regardless.
  const nextNumber = (profileCount ?? 0) + (pendingCount ?? 0);
  const padded = String(nextNumber).padStart(3, "0");
  return `${orgCode}-EMP${padded}`;
}
