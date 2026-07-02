"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Upload, ShieldAlert } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { createClient } from "@/lib/supabase/client";
import { FormInput } from "@/components/ui/form-input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";

const MAX_LOGO_BYTES = 1 * 1024 * 1024;

export function OrganizationSettings() {
  const { profile, organization, hasPermission, loading: sessionLoading } = useSessionProfile();
  const supabase = createClient();
  const { showToast } = useToast();

  const [form, setForm] = useState({ name: "", address: "", firstHalf: "09:15", secondHalf: "14:00" });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!organization) return;
    setForm({
      name: organization.name,
      address: organization.address ?? "",
      firstHalf: organization.first_half_cutoff.slice(0, 5),
      secondHalf: organization.second_half_cutoff.slice(0, 5),
    });
    setLogoPreview(organization.logo_url);
  }, [organization]);

  const canEdit = hasPermission("org_settings");

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_LOGO_BYTES) {
      showToast("Logo must be 1 MB or smaller", "error");
      return;
    }
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organization || !profile) return;
    setSaving(true);
    try {
      let logoUrl = organization.logo_url;
      if (logoFile) {
        const ext = logoFile.name.split(".").pop();
        const path = `${profile.id}/logo.${ext}`;
        const { error: uploadError } = await supabase.storage.from("org-logos").upload(path, logoFile, { upsert: true });
        if (uploadError) throw uploadError;
        logoUrl = supabase.storage.from("org-logos").getPublicUrl(path).data.publicUrl;
      }

      const { error } = await supabase
        .from("organizations")
        .update({
          name: form.name,
          address: form.address,
          logo_url: logoUrl,
          first_half_cutoff: form.firstHalf,
          second_half_cutoff: form.secondHalf,
        })
        .eq("id", organization.id);
      if (error) throw error;

      showToast("Organization settings updated.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save settings", "error");
    } finally {
      setSaving(false);
    }
  };

  if (sessionLoading) {
    return <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>;
  }

  if (!canEdit) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl surface-sunken py-16 text-center">
        <ShieldAlert size={28} className="text-muted" />
        <p className="font-medium">You don't have permission to view organization settings</p>
        <p className="max-w-sm text-sm text-muted">Ask your administrator to grant you the Organization Settings permission.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Organization Settings</h1>
        <p className="mt-1 text-sm text-muted">These settings apply organization-wide.</p>
      </div>

      <form onSubmit={handleSave} className="max-w-2xl rounded-2xl surface p-6 shadow-card">
        <div className="flex flex-col gap-5">
          <FormInput label="Organization Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">Organization Logo</span>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl surface-sunken">
                {logoPreview ? (
                  <Image src={logoPreview} alt="Logo" width={64} height={64} className="h-full w-full object-cover" />
                ) : (
                  <Upload size={20} className="text-muted" />
                )}
              </div>
              <label className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-lg surface px-3.5 py-2 text-sm font-medium hover:border-stamp-500">
                <input type="file" accept="image/png,image/jpeg,image/gif" onChange={handleLogoChange} className="sr-only" />
                Change logo
              </label>
            </div>
          </div>

          <FormInput label="Organization Address" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />

          <div className="grid gap-5 sm:grid-cols-2">
            <FormInput
              label="First Half Attendance Cut-Off"
              type="time"
              value={form.firstHalf}
              onChange={(e) => setForm((f) => ({ ...f, firstHalf: e.target.value }))}
              required
            />
            <FormInput
              label="Second Half Attendance Cut-Off"
              type="time"
              value={form.secondHalf}
              onChange={(e) => setForm((f) => ({ ...f, secondHalf: e.target.value }))}
              required
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
