"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { FormInput } from "@/components/ui/form-input";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";
import { useToast } from "@/components/toast-provider";
import { createClient } from "@/lib/supabase/client";

type Step = "email" | "otp" | "password";

export default function EmployeeFirstLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const supabase = createClient();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });
      if (otpError) throw otpError;
      setStep("otp");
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
      const { data, error: verifyError } = await supabase.auth.verifyOtp({ email, token: otp, type: "email" });
      if (verifyError) throw verifyError;
      if (!data.session) throw new Error("Verification failed. Please try again.");

      // Materialize the real profile from the employer-created pending record.
      const { error: claimError } = await supabase.rpc("claim_employee_profile", { p_email: email });
      if (claimError) {
        throw new Error(
          "No employee record was found for this email. Please contact your employer to be added before activating your account."
        );
      }

      setStep("password");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired code");
    } finally {
      setLoading(false);
    }
  };

  const setInitialPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      showToast("Account activated. Welcome to WorkTrack.", "success");
      router.push("/employee/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not set password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Activate your account" subtitle="First time signing in? Verify your email to set up your password.">
      {step === "email" && (
        <form onSubmit={sendOtp} className="flex flex-col gap-5">
          <FormInput
            label="Registered Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            hint="Use the email your employer added you with"
            required
          />
          {error && <span className="text-xs text-signal-rose">{error}</span>}
          <Button type="submit" loading={loading} className="w-full">
            Send Verification Code
          </Button>
          <p className="text-center text-sm text-muted">
            Already activated?{" "}
            <Link href="/employee/login" className="focus-ring rounded font-medium text-stamp-500 hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={verifyOtp} className="flex flex-col gap-5">
          <p className="text-sm text-muted">Code sent to {email}</p>
          <OtpInput value={otp} onChange={setOtp} />
          {error && <span className="text-xs text-signal-rose">{error}</span>}
          <Button type="submit" loading={loading} className="w-full">
            Verify Code
          </Button>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={setInitialPassword} className="flex flex-col gap-5">
          <FormInput
            label="Create Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            hint="At least 8 characters"
            required
          />
          {error && <span className="text-xs text-signal-rose">{error}</span>}
          <Button type="submit" loading={loading} className="w-full">
            Activate Account
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
