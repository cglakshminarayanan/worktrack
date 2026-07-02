"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, FolderKanban } from "lucide-react";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { useClients } from "@/hooks/use-clients";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/form-fields";
import { useToast } from "@/components/toast-provider";
import { ClientFormModal } from "@/components/shared/client-form-modal";
import type { Tables } from "@/types/database";

export default function LogsClientPage() {
  const { profile, loading: sessionLoading } = useSessionProfile();
  const { clients, loading, reload } = useClients(profile?.org_id);
  const supabase = createClient();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editClient, setEditClient] = useState<Tables<"clients"> | null>(null);
  const [removeClient, setRemoveClient] = useState<Tables<"clients"> | null>(null);
  const [removing, setRemoving] = useState(false);

  const openAdd = () => {
    setEditClient(null);
    setFormOpen(true);
  };
  const openEdit = (c: Tables<"clients">) => {
    setEditClient(c);
    setFormOpen(true);
  };

  const confirmRemove = async () => {
    if (!removeClient) return;
    setRemoving(true);
    try {
      const { error } = await supabase.from("clients").update({ deleted_at: new Date().toISOString() }).eq("id", removeClient.id);
      if (error) throw error;
      showToast("Client removed.", "success");
      reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not remove client", "error");
    } finally {
      setRemoving(false);
      setRemoveClient(null);
    }
  };

  const loadingAny = sessionLoading || loading;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Clients</h1>
          <p className="mt-1 text-sm text-muted">Shared across your organization. Any employee can create, modify, or remove clients.</p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={16} />
          Add Client
        </Button>
      </div>

      {loadingAny ? (
        <div className="animate-pulse rounded-2xl surface p-8 text-center text-muted">Loading…</div>
      ) : clients.length === 0 ? (
        <EmptyState icon={<FolderKanban size={28} />} title="No clients yet" description="Add your first client to start assigning activity to them." />
      ) : (
        <div className="overflow-hidden rounded-2xl surface shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="surface-sunken text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">PAN</th>
                <th className="px-5 py-3 font-medium">GSTIN</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3.5 font-medium">{c.name}</td>
                  <td className="px-5 py-3.5">
                    <Badge>{c.client_type}</Badge>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-muted">{c.pan || "—"}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-muted">{c.gstin || "—"}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => openEdit(c)}
                        aria-label="Edit client"
                        className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-ink-900/5 hover:text-stamp-500 dark:hover:bg-white/5"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => setRemoveClient(c)}
                        aria-label="Remove client"
                        className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-signal-rose/10 hover:text-signal-rose"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {profile && (
        <ClientFormModal open={formOpen} onClose={() => setFormOpen(false)} onSaved={() => reload()} orgId={profile.org_id} editClient={editClient} />
      )}

      {removeClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={() => setRemoveClient(null)} />
          <div className="animate-punch-in relative w-full max-w-sm rounded-2xl surface p-6 shadow-card">
            <h2 className="font-display text-lg font-bold">Remove client</h2>
            <p className="mt-2 text-sm text-muted">
              Remove <strong>{removeClient.name}</strong>? Historical activity records referencing this client are preserved.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setRemoveClient(null)}>
                Cancel
              </Button>
              <Button variant="danger" loading={removing} onClick={confirmRemove}>
                Remove
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
