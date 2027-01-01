"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Building2,
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/modules/admin/admin.actions";
import { ADMIN_ROLE_LABELS } from "@/modules/auth/roles";
import type { AdminRole } from "@prisma/client";

interface AdminSidebarProps {
  siteName: string;
  userName: string;
  userEmail: string;
  role: AdminRole;
}

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/dashboard/jobs", label: "Jobs", icon: Briefcase, exact: false },
  { href: "/admin/dashboard/categories", label: "Categories", icon: FolderOpen, exact: false },
  { href: "/admin/dashboard/companies", label: "Companies", icon: Building2, exact: false },
  { href: "/admin/dashboard/settings", label: "Settings", icon: Settings, exact: false },
];

export function AdminSidebar({ siteName, userName, userEmail, role }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white text-foreground lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <span className="glass-button-primary flex h-9 w-9 items-center justify-center rounded-lg">
            <Newspaper className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="font-serif text-base font-bold text-foreground">{siteName}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              Admin CMS
            </p>
          </div>
        </Link>
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Site <ExternalLink className="h-3 w-3" />
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              aria-label="Sign Out"
              title="Sign Out"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>

      <nav
        aria-label="Admin Navigation"
        className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:space-y-1 lg:overflow-visible"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const isActive = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "glass-button-primary"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}

        <div className="hidden pt-4 lg:block">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>View Public Site</span>
          </Link>
        </div>
      </nav>

      <div className="hidden border-t border-slate-200 p-4 lg:block">
        <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="truncate text-sm font-semibold text-foreground">{userName}</p>
          <p className="truncate text-xs text-muted">{userEmail}</p>
          <span className="mt-2 inline-block rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
            {ADMIN_ROLE_LABELS[role]}
          </span>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
