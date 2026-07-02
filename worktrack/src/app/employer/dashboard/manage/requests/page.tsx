"use client";

import { useMemo, useState } from "react";
import { Inbox } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { useAttendanceRequests } from "@/hooks/use-attendance-requests";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/form-fields";
import { ReviewRequestModal } from "@/components/employer/review-request-modal";
import type { Tables } from "@/types/database";

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
] as const;

const TYPE_LABEL: Record<string, string> = { leave: "Leave", wfh: "Work From Home", manual: "Manual Correction" };

export default function ManageRequestsPage() {
  const { profile, hasPermission, loading: sessionLoading } = useSessionProfile();
  const { requests, loading, reload } = useAttendanceRequests(profile?.org_id);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("pending");
  const [selected, setSelected] = useState<Tables<"attendance_requests"> | null>(null);

  const canReview = hasPermission("grant_leave_wfh");
  const filtered = useMemo(() => requests.filter((r) => r.status === tab), [requests, tab]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Leave / WFH Requests</h1>
        <p className="mt-1 text-sm text-muted">Review and respond to attendance correction, leave, and WFH requests.</p>
      </div>

      <div className="flex gap-2 border-b">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`focus-ring -mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t.key ? "border-stamp-500 text-stamp-500" : "border-transparent text-muted hover:text-current"
            }`}
          >
            {t.label}
            {t.key === "pending" && requests.filter((r) => r.status === "pending").length > 0 && (
              <span className="ml-1.5 rounded-full bg-signal-rose px-1.5 py-0.5 text-[10px] font-bold text-white">
                {requests.filter((r) => r.status === "pending").length}
              </span>
            )}
          </button>
        ))}
      </div>

      {sessionLoading || loading ? (
        <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading requests…</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Inbox size={28} />} title={`No ${tab} requests`} />
      ) : (
        <div className="overflow-hidden rounded-2xl surface shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="surface-sunken text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Employee</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Note</th>
                {canReview && tab === "pending" && <th className="px-5 py-3 font-medium text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3.5 font-medium">{r.profile_name_snapshot}</td>
                  <td className="px-5 py-3.5">{TYPE_LABEL[r.request_type]}</td>
                  <td className="px-5 py-3.5 font-mono text-xs">{r.date}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={r.status === "approved" ? "success" : r.status === "rejected" ? "danger" : "warning"}>
                      {r.status}
                    </Badge>
                  </td>
                  <td className="max-w-xs truncate px-5 py-3.5 text-muted">{r.reviewer_note || "—"}</td>
                  {canReview && tab === "pending" && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setSelected(r)}
                        className="focus-ring rounded-lg bg-stamp-500 px-3 py-1.5 text-xs font-semibold text-ink-950 hover:scale-[1.02]"
                      >
                        Review
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {profile && (
        <ReviewRequestModal
          open={!!selected}
          onClose={() => setSelected(null)}
          onReviewed={reload}
          request={selected}
          orgId={profile.org_id}
        />
      )}
    </div>
  );
}
