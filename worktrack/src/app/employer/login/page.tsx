"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/layout/auth-shell";
import { FormInput } from "@/components/ui/form-input";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";
import { useToast } from "@/components/toast-provider";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type Step = "credentials" | "otp";

function EmployerLoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { showToast } = useToast();
  const supabase = createClient();

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error: pwError } = await supabase.auth.signInWithPassword({ email, password });
      if (pwError) throw pwError;

      // Password confirmed — now issue a fresh OTP as the second factor,
      // then immediately end that provisional session until OTP verifies.
      const { error: otpError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (otpError) throw otpError;

      setStep("otp");
      showToast("A verification code has been sent to your email.", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleOtp = async (e: React.FormEvent) => {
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

      showToast("Signed in successfully.", "success");
      router.push("/employer/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired code");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setLoading(true);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (otpError) throw otpError;
      showToast("A new code has been sent.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not resend code", "error");
    } finally {
      setLoading(false);
    }
  };

  if (step === "otp") {
    return (
      <AuthShell title="Enter verification code" subtitle={`We sent a 6-digit code to ${email}`}>
        <form onSubmit={handleOtp} className="flex flex-col gap-5">
          <OtpInput value={otp} onChange={setOtp} />
          {error && <span className="text-xs text-signal-rose">{error}</span>}
          <Button type="submit" loading={loading} className="w-full">
            Verify & Sign In
          </Button>
          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={() => setStep("credentials")} className="focus-ring rounded text-muted hover:text-current">
              Back
            </button>
            <button type="button" onClick={resendOtp} className="focus-ring rounded font-medium text-stamp-500 hover:underline">
              Resend code
            </button>
          </div>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Employer Login" subtitle="Sign in to manage your organization.">
      <form onSubmit={handleCredentials} className="flex flex-col gap-5">
        <FormInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <FormInput label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <span className="text-xs text-signal-rose">{error}</span>}
        <div className="flex justify-end">
          <Link href="/employer/forgot-password" className="focus-ring rounded text-sm font-medium text-stamp-500 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" loading={loading} className="w-full">
          Continue
        </Button>
        <p className="text-center text-sm text-muted">
          New organization?{" "}
          <Link href="/employer/register" className="focus-ring rounded font-medium text-stamp-500 hover:underline">
            Register here
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default function EmployerLoginPage() {
  return (
    <Suspense fallback={null}>
      <EmployerLoginForm />
    </Suspense>
  );
}

