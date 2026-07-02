"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Upload } from "lucide-react";
import { AuthShell } from "@/components/layout/auth-shell";
import { FormInput } from "@/components/ui/form-input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { createClient } from "@/lib/supabase/client";

const MAX_LOGO_BYTES = 1 * 1024 * 1024;

export default function EmployerRegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const supabase = createClient();

  const [form, setForm] = useState({
    fullName: "",
    designation: "",
    orgName: "",
    orgCode: "",
    address: "",
    email: "",
    password: "",
    firstHalfCutoff: "09:15",
    secondHalfCutoff: "14:00",
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/gif"].includes(file.type)) {
      setErrors((prev) => ({ ...prev, logo: "Logo must be PNG, JPG, or GIF" }));
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setErrors((prev) => ({ ...prev, logo: "Logo must be 1 MB or smaller" }));
      return;
    }
    setErrors((prev) => ({ ...prev, logo: "" }));
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = "Required";
    if (!form.orgName.trim()) next.orgName = "Required";
    if (!form.orgCode.trim() || !/^[A-Za-z0-9]{2,10}$/.test(form.orgCode))
      next.orgCode = "2-10 letters/numbers, used as your org's employee ID prefix";
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Valid email required";
    if (form.password.length < 8) next.password = "At least 8 characters";
    setErrors((prev) => ({ ...prev, ...next }));
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      // 1. Create the auth user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
      });
      if (signUpError) throw signUpError;
      if (!signUpData.user) throw new Error("Account creation failed. Please try again.");

      // 2. Upload logo, if provided (bucket is public-read; path scoped by new user id)
      let logoUrl: string | null = null;
      if (logoFile) {
        const ext = logoFile.name.split(".").pop();
        const path = `${signUpData.user.id}/logo.${ext}`;
        const { error: uploadError } = await supabase.storage.from("org-logos").upload(path, logoFile, {
          upsert: true,
        });
        if (uploadError) throw uploadError;
        const { data: publicUrl } = supabase.storage.from("org-logos").getPublicUrl(path);
        logoUrl = publicUrl.publicUrl;
      }

      // 3. Create organization + primary admin profile
      const { error: rpcError } = await supabase.rpc("register_organization", {
        p_org_name: form.orgName,
        p_org_code: form.orgCode,
        p_address: form.address,
        p_email: form.email,
        p_logo_url: logoUrl,
        p_first_half_cutoff: form.firstHalfCutoff,
        p_second_half_cutoff: form.secondHalfCutoff,
        p_admin_name: form.fullName,
        p_admin_designation: form.designation,
      });
      if (rpcError) throw rpcError;

      showToast("Organization registered. Please verify your email to continue.", "success");
      router.push(`/employer/login?email=${encodeURIComponent(form.email)}`);
    } catch (err) {
      const pgError = err as { code?: string; message?: string };
      if (pgError.code === "23505" && pgError.message?.includes("org_code")) {
        setErrors((prev) => ({ ...prev, orgCode: "This organization code is already taken. Please choose a different one." }));
        showToast("That organization code is already in use.", "error");
      } else {
        showToast(err instanceof Error ? err.message : "Registration failed", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Register your organization"
      subtitle="You'll become the Primary Administrator for this workspace."
      width="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput label="Your Full Name" value={form.fullName} onChange={update("fullName")} error={errors.fullName} required />
          <FormInput label="Your Designation" value={form.designation} onChange={update("designation")} placeholder="e.g. Managing Director" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput label="Organization Name" value={form.orgName} onChange={update("orgName")} error={errors.orgName} required />
          <FormInput
            label="Organization Code"
            value={form.orgCode}
            onChange={update("orgCode")}
            error={errors.orgCode}
            hint="Used as employee ID prefix, e.g. ACME-EMP001"
            placeholder="ACME"
            required
          />
        </div>

        <FormInput label="Organization Address" value={form.address} onChange={update("address")} placeholder="Street, City, State, PIN" />

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Organization Logo</span>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl surface-sunken">
              {logoPreview ? (
                <Image src={logoPreview} alt="Logo preview" width={64} height={64} className="h-full w-full object-cover" />
              ) : (
                <Upload size={20} className="text-muted" />
              )}
            </div>
            <label className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-lg surface px-3.5 py-2 text-sm font-medium hover:border-stamp-500">
              <input type="file" accept="image/png,image/jpeg,image/gif" onChange={handleLogoChange} className="sr-only" />
              Choose file
            </label>
            <span className="text-xs text-muted">PNG, JPG, or GIF — max 1 MB</span>
          </div>
          {errors.logo && <span className="text-xs text-signal-rose">{errors.logo}</span>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput label="Email Address" type="email" value={form.email} onChange={update("email")} error={errors.email} required />
          <FormInput label="Password" type="password" value={form.password} onChange={update("password")} error={errors.password} required />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput
            label="First Half Attendance Cut-Off"
            type="time"
            value={form.firstHalfCutoff}
            onChange={update("firstHalfCutoff")}
            required
          />
          <FormInput
            label="Second Half Attendance Cut-Off"
            type="time"
            value={form.secondHalfCutoff}
            onChange={update("secondHalfCutoff")}
            required
          />
        </div>

        <Button type="submit" loading={loading} className="mt-2 w-full">
          Register Organization
        </Button>

        <p className="text-center text-sm text-muted">
          Already registered?{" "}
          <a href="/employer/login" className="focus-ring rounded font-medium text-stamp-500 hover:underline">
            Sign in
          </a>
        </p>
      </form>
    </AuthShell>
  );
}
