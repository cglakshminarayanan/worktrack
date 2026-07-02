"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/layout/auth-shell";
import { FormInput } from "@/components/ui/form-input";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";
import { useToast } from "@/components/toast-provider";
import { createClient } from "@/lib/supabase/client";

type Step = "request" | "verify" | "reset";

export function ForgotPasswordFlow({ portal }: { portal: "employer" | "employee" }) {
  const router = useRouter();
  const { showToast } = useToast();
  const supabase = createClient();

  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (otpError) throw otpError;
      setStep("verify");
      showToast("A verification code has been sent to your email.", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send code");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (otp.length !== 6) {
      setError("Enter the 6-digit code");
      return;
    }
    setLoading(true);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: otp, type: "email" });
      if (verifyError) throw verifyError;
      setStep("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired code");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) throw updateError;
      showToast("Password updated. Please sign in.", "success");
      await supabase.auth.signOut();
      router.push(`/${portal}/login?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Reset your password" subtitle="Verify your identity via email to set a new password.">
      {step === "request" && (
        <form onSubmit={requestOtp} className="flex flex-col gap-5">
          <FormInput label="Registered Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {error && <span className="text-xs text-signal-rose">{error}</span>}
          <Button type="submit" loading={loading} className="w-full">
            Send Verification Code
          </Button>
        </form>
      )}

      {step === "verify" && (
        <form onSubmit={verifyOtp} className="flex flex-col gap-5">
          <p className="text-sm text-muted">Code sent to {email}</p>
          <OtpInput value={otp} onChange={setOtp} />
          {error && <span className="text-xs text-signal-rose">{error}</span>}
          <Button type="submit" loading={loading} className="w-full">
            Verify Code
          </Button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={resetPassword} className="flex flex-col gap-5">
          <FormInput
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            hint="At least 8 characters"
            required
          />
          {error && <span className="text-xs text-signal-rose">{error}</span>}
          <Button type="submit" loading={loading} className="w-full">
            Update Password
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
