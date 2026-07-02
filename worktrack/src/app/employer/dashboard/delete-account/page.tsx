"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";
import { useToast } from "@/components/toast-provider";

type Step = "warning" | "otp" | "deleting";

export default function DeleteAccountPage() {
  const router = useRouter();
  const { profile, organization, hasPermission, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();
  const { showToast } = useToast();

  const [step, setStep] = useState<Step>("warning");
  const [confirmText, setConfirmText] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canDelete = hasPermission("org_settings");

  const sendOtp = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({ email: profile.email, options: { shouldCreateUser: false } });
      if (otpError) throw otpError;
      setStep("otp");
      showToast("A verification code has been sent to your email.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not send verification code", "error");
    } finally {
      setLoading(false);
    }
  };

  const verifyAndDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (otp.length !== 6) {
      setError("Enter the 6-digit code");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({ email: profile.email, token: otp, type: "email" });
      if (verifyError) throw verifyError;

      setStep("deleting");
      const { error: deleteError } = await supabase.rpc("delete_organization", { p_org_id: profile.org_id });
      if (deleteError) throw deleteError;

      showToast("Organization deleted.", "success");
      await supabase.auth.signOut();
      router.push("/");
    } catch (err) {
      setStep("otp");
      showToast(err instanceof Error ? err.message : "Could not delete organization", "error");
    } finally {
      setLoading(false);
    }
  };

  if (sessionLoading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }

  if (!canDelete) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl surface-sunken py-16 text-center">
        <ShieldAlert size={28} className="text-muted" />
        <p className="font-medium">You don't have permission to delete this organization</p>
        <p className="max-w-sm text-sm text-muted">This requires the Organization Settings permission, which includes deletion rights.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Delete Account</h1>
        <p className="mt-1 text-sm text-muted">Permanently delete {organization?.name} and everything in it.</p>
      </div>

      <div className="max-w-xl rounded-2xl surface p-6 shadow-card">
        {step === "warning" && (
          <div className="flex flex-col gap-5">
            <div className="flex items-start gap-3 rounded-lg bg-signal-rose/10 p-4">
              <AlertTriangle size={20} className="mt-0.5 shrink-0 text-signal-rose" />
              <div className="text-sm">
                <p className="font-semibold text-signal-rose">This cannot be undone</p>
                <p className="mt-1 text-muted">
                  Deleting your organization permanently removes the employer account, every employee account, all
                  attendance data, activity data, client data, uploaded files, and settings. Nobody in your
                  organization will be able to sign in afterward.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="confirm-text" className="text-sm font-medium">
                Type <span className="font-mono">DELETE</span> to confirm
              </label>
              <input
                id="confirm-text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                className="focus-ring rounded-lg surface px-3.5 py-2.5 text-sm"
              />
            </div>

            <Button variant="danger" disabled={confirmText !== "DELETE"} loading={loading} onClick={sendOtp} className="w-full">
              Continue to Verification
            </Button>
          </div>
        )}

        {step === "otp" && (
          <form onSubmit={verifyAndDelete} className="flex flex-col gap-5">
            <p className="text-sm text-muted">Enter the 6-digit code sent to {profile?.email} to confirm permanent deletion.</p>
            <OtpInput value={otp} onChange={setOtp} />
            {error && <span className="text-xs text-signal-rose">{error}</span>}
            <Button type="submit" variant="danger" loading={loading} className="w-full">
              Permanently Delete Organization
            </Button>
            <button type="button" onClick={() => setStep("warning")} className="focus-ring rounded text-sm text-muted hover:text-current">
              Cancel
            </button>
          </form>
        )}

        {step === "deleting" && (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-signal-rose border-t-transparent" />
            <p className="text-sm text-muted">Deleting your organization…</p>
          </div>
        )}
      </div>
    </div>
  );
}
