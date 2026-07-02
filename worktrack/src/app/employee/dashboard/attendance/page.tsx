"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, MapPin, XCircle } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { useClock } from "@/hooks/use-clock";
import { createClient } from "@/lib/supabase/client";
import { getHalfWindowState, formatTime } from "@/lib/attendance-cutoff";
import { captureLocation } from "@/lib/geolocation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import type { Tables } from "@/types/database";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function HalfCard({
  label,
  cutoff,
  windowMinutes,
  now,
  status,
  time,
  onMark,
  marking,
}: {
  label: string;
  cutoff: string;
  windowMinutes: number;
  now: Date;
  status: "present" | "absent" | "pending";
  time: string | null;
  onMark: () => void;
  marking: boolean;
}) {
  const windowState = getHalfWindowState(cutoff, windowMinutes, now);
  const alreadyDecided = status === "present" || status === "absent";

  return (
    <div className="rounded-2xl surface p-6 shadow-card">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold">{label}</h3>
        <Clock3 size={18} className="text-muted" />
      </div>
      <p className="mt-1 text-sm text-muted">
        Window: {formatTime(cutoff)} – {formatTime(cutoff)} +{windowMinutes}m
      </p>

      <div className="mt-5">
        {alreadyDecided ? (
          <div
            className={`flex items-center gap-2 rounded-lg p-3.5 text-sm font-medium ${
              status === "present" ? "bg-signal-teal/15 text-signal-tealDark" : "bg-signal-rose/15 text-signal-rose"
            }`}
          >
            {status === "present" ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {status === "present" ? "Marked Present" : "Marked Absent"}
            {time && <span className="ml-auto font-mono text-xs">{new Date(time).toLocaleTimeString()}</span>}
          </div>
        ) : windowState === "pending" ? (
          <Button variant="secondary" disabled className="w-full">
            Opens at {formatTime(cutoff)}
          </Button>
        ) : windowState === "expired" ? (
          <div className="flex items-center gap-2 rounded-lg bg-signal-rose/15 p-3.5 text-sm font-medium text-signal-rose">
            <XCircle size={16} />
            Window closed — marking absent…
          </div>
        ) : (
          <Button onClick={onMark} loading={marking} className="w-full">
            <MapPin size={16} />
            Mark Present
          </Button>
        )}
      </div>
    </div>
  );
}

export default function EmployeeAttendancePage() {
  const { profile, organization, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();
  const { showToast } = useToast();
  const now = useClock();

  const [attendance, setAttendance] = useState<Tables<"attendance"> | null>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState<"first" | "second" | null>(null);

  const firstCutoff = profile?.first_half_cutoff ?? organization?.first_half_cutoff ?? "09:15";
  const secondCutoff = profile?.second_half_cutoff ?? organization?.second_half_cutoff ?? "14:00";
  const windowMinutes = organization?.attendance_window_minutes ?? 15;

  useEffect(() => {
    async function reload() {
      if (!profile) return;
      const { data } = await supabase
        .from("attendance")
        .select("*")
        .eq("org_id", profile.org_id)
        .eq("profile_id", profile.id)
        .eq("date", todayISO())
        .maybeSingle();
      setAttendance(data);
      setLoading(false);
    }
    reload();
  }, [profile, supabase]);

  // Lazily auto-mark absent once a half's window has expired with no record.
  useEffect(() => {
    if (!profile || loading) return;

    async function autoAbsent() {
      const firstExpired = getHalfWindowState(firstCutoff, windowMinutes, now) === "expired";
      const secondExpired = getHalfWindowState(secondCutoff, windowMinutes, now) === "expired";
      const firstUnset = !attendance || attendance.first_half_status === "pending";
      const secondUnset = !attendance || attendance.second_half_status === "pending";

      if ((firstExpired && firstUnset) || (secondExpired && secondUnset)) {
        const payload = {
          org_id: profile!.org_id,
          profile_id: profile!.id,
          date: todayISO(),
          first_half_status: firstExpired && firstUnset ? ("absent" as const) : attendance?.first_half_status ?? ("pending" as const),
          second_half_status: secondExpired && secondUnset ? ("absent" as const) : attendance?.second_half_status ?? ("pending" as const),
        };
        const { data } = await supabase
          .from("attendance")
          .upsert(payload, { onConflict: "org_id,profile_id,date" })
          .select()
          .single();
        if (data) setAttendance(data);
      }
    }
    autoAbsent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, loading, profile]);

  const markHalf = async (half: "first" | "second") => {
    if (!profile) return;
    setMarking(half);
    try {
      const { lat, lng } = await captureLocation();
      const nowIso = new Date().toISOString();
      const payload =
        half === "first"
          ? {
              org_id: profile.org_id,
              profile_id: profile.id,
              date: todayISO(),
              first_half_status: "present" as const,
              first_half_time: nowIso,
              first_half_lat: lat,
              first_half_lng: lng,
              second_half_status: attendance?.second_half_status ?? ("pending" as const),
            }
          : {
              org_id: profile.org_id,
              profile_id: profile.id,
              date: todayISO(),
              second_half_status: "present" as const,
              second_half_time: nowIso,
              second_half_lat: lat,
              second_half_lng: lng,
              first_half_status: attendance?.first_half_status ?? ("pending" as const),
            };

      const { data, error } = await supabase
        .from("attendance")
        .upsert(payload, { onConflict: "org_id,profile_id,date" })
        .select()
        .single();
      if (error) throw error;
      setAttendance(data);
      showToast(`${half === "first" ? "First" : "Second"} half attendance marked.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not mark attendance", "error");
    } finally {
      setMarking(null);
    }
  };

  if (sessionLoading || loading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Today's Attendance</h1>
        <p className="mt-1 text-sm text-muted">
          {new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <HalfCard
          label="First Half"
          cutoff={firstCutoff}
          windowMinutes={windowMinutes}
          now={now}
          status={attendance?.first_half_status ?? "pending"}
          time={attendance?.first_half_time ?? null}
          onMark={() => markHalf("first")}
          marking={marking === "first"}
        />
        <HalfCard
          label="Second Half"
          cutoff={secondCutoff}
          windowMinutes={windowMinutes}
          now={now}
          status={attendance?.second_half_status ?? "pending"}
          time={attendance?.second_half_time ?? null}
          onMark={() => markHalf("second")}
          marking={marking === "second"}
        />
      </div>

      <p className="text-xs text-muted">
        Attendance requires location access and can only be marked for today, within the configured cut-off window.
      </p>
    </div>
  );
}
