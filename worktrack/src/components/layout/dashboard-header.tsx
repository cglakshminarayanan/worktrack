"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NotificationBell } from "@/components/layout/notification-bell";
import { createClient } from "@/lib/supabase/client";
import type { SessionProfile } from "@/types/app";
import type { Tables } from "@/types/database";

export function DashboardHeader({
  profile,
  organization,
  portal,
}: {
  profile: SessionProfile | null;
  organization: Tables<"organizations"> | null;
  portal: "employer" | "employee";
}) {
  const router = useRouter();
  const supabase = createClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push(`/${portal}/login`);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b surface px-5">
      <div className="flex items-center gap-3">
        {organization?.logo_url ? (
          <Image
            src={organization.logo_url}
            alt={organization.name}
            width={32}
            height={32}
            className="rounded-lg object-cover"
          />
        ) : null}
        <div>
          <p className="text-sm font-semibold leading-none">{organization?.name ?? "WorkTrack"}</p>
          {organization?.org_code && (
            <p className="mt-0.5 font-mono text-[11px] text-muted">{organization.org_code}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <NotificationBell profileId={profile?.id} />

        <ThemeToggle />

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="focus-ring flex items-center gap-2 rounded-full surface py-1.5 pl-1.5 pr-3 hover:border-stamp-500"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-stamp-500 text-xs font-bold text-ink-950">
              {profile?.name?.charAt(0).toUpperCase() ?? "U"}
            </span>
            <span className="hidden text-sm font-medium sm:inline">{profile?.name ?? "Account"}</span>
            <ChevronDown size={14} className="text-muted" />
          </button>

          {menuOpen && (
            <div className="animate-punch-in absolute right-0 mt-2 w-56 overflow-hidden rounded-xl surface shadow-card">
              <div className="border-b px-4 py-3">
                <p className="text-sm font-medium">{profile?.name}</p>
                <p className="text-xs text-muted">{profile?.email}</p>
                {profile?.employee_code && (
                  <p className="mt-1 font-mono text-[11px] text-muted">{profile.employee_code}</p>
                )}
              </div>
              <div className="py-1">
                <Link
                  href={`/${portal}/dashboard/settings`}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-ink-900/5 dark:hover:bg-white/5"
                  onClick={() => setMenuOpen(false)}
                >
                  <Settings size={15} />
                  Organization Settings
                </Link>
                <Link
                  href={`/${portal}/dashboard/profile`}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-ink-900/5 dark:hover:bg-white/5"
                  onClick={() => setMenuOpen(false)}
                >
                  <User size={15} />
                  My Profile
                </Link>
              </div>
              <div className="border-t py-1">
                <button
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-signal-rose hover:bg-signal-rose/10"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
