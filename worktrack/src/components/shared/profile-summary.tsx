"use client";

import { useSessionProfile } from "@/hooks/use-session-profile";
import { Badge } from "@/components/ui/badge";

export function ProfileSummary() {
  const { profile, loading } = useSessionProfile();

  if (loading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }
  if (!profile) return null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="mt-1 text-sm text-muted">Your account details within this organization.</p>
      </div>

      <div className="max-w-lg rounded-2xl surface p-6 shadow-card">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-stamp-500 font-display text-xl font-bold text-ink-950">
            {profile.name.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="font-display text-lg font-semibold">{profile.name}</p>
            <p className="text-sm text-muted">{profile.email}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t pt-5 text-sm">
          <div>
            <p className="text-muted">Role</p>
            <p className="mt-1 font-medium capitalize">
              {profile.role}
              {profile.is_primary_admin ? " · Primary Admin" : ""}
            </p>
          </div>
          <div>
            <p className="text-muted">Designation</p>
            <p className="mt-1 font-medium">{profile.designation || "—"}</p>
          </div>
          {profile.employee_code && (
            <div>
              <p className="text-muted">Employee ID</p>
              <p className="mt-1 font-mono text-xs">{profile.employee_code}</p>
            </div>
          )}
          <div>
            <p className="text-muted">Status</p>
            <p className="mt-1">
              <Badge tone={profile.is_active ? "success" : "danger"}>{profile.is_active ? "Active" : "Inactive"}</Badge>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
