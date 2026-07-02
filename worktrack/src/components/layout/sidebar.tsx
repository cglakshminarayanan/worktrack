"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { CreditFooter } from "@/components/layout/credit-footer";

export type NavItem = { label: string; href: string };
export type NavGroup = { key: string; label: string; icon: React.ReactNode; items: NavItem[] };
export type NavLeaf = { key: string; label: string; icon: React.ReactNode; href: string };
export type NavEntry = NavGroup | NavLeaf;

function isGroup(entry: NavEntry): entry is NavGroup {
  return "items" in entry;
}

export function Sidebar({ entries }: { entries: NavEntry[] }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  // Multiple groups can be open simultaneously — a Set, not a single active key.
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () => new Set(entries.filter(isGroup).map((g) => g.key))
  );

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r surface transition-all duration-200 ${
        collapsed ? "w-[76px]" : "w-64"
      }`}
    >
      <div className="flex h-16 items-center justify-between px-4">
        {!collapsed && <Logo size={28} />}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="focus-ring ml-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-ink-900/5 dark:hover:bg-white/5"
        >
          {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2">
        {entries.map((entry) => {
          if (!isGroup(entry)) {
            const active = pathname === entry.href;
            return (
              <Link
                key={entry.key}
                href={entry.href}
                className={`focus-ring mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active ? "bg-stamp-500/15 text-stamp-500" : "hover:bg-ink-900/5 dark:hover:bg-white/5"
                }`}
              >
                <span className="shrink-0">{entry.icon}</span>
                {!collapsed && <span>{entry.label}</span>}
              </Link>
            );
          }

          const open = openGroups.has(entry.key);
          return (
            <div key={entry.key} className="mb-1">
              <button
                onClick={() => toggleGroup(entry.key)}
                className="focus-ring flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-ink-900/5 dark:hover:bg-white/5"
              >
                <span className="shrink-0">{entry.icon}</span>
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left">{entry.label}</span>
                    <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                  </>
                )}
              </button>
              {!collapsed && open && (
                <div className="ml-4 mt-1 flex flex-col gap-0.5 border-l pl-4">
                  {entry.items.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`focus-ring rounded-md px-3 py-2 text-sm transition-colors ${
                          active ? "text-stamp-500 font-medium" : "text-muted hover:text-current"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="px-4 py-4">
          <CreditFooter />
        </div>
      )}
    </aside>
  );
}
