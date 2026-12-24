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
    <aside className="flex w-full flex-col border-b border-border bg-[#0f172a] text-slate-100 lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white">
            <Newspaper className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="font-serif text-base font-bold text-white">{siteName}</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Admin CMS
            </p>
          </div>
        </Link>
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
        >
          Site <ExternalLink className="h-3 w-3" />
        </Link>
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
                "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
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
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>View Public Site</span>
          </Link>
        </div>
      </nav>

      <div className="hidden border-t border-white/10 p-4 lg:block">
        <div className="mb-3">
          <p className="truncate text-sm font-medium text-white">{userName}</p>
          <p className="truncate text-xs text-slate-400">{userEmail}</p>
          <span className="mt-1.5 inline-block rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-300">
            {role}
          </span>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
