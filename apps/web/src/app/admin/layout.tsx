"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Map,
  Settings,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/complaints", label: "Complaints", icon: ClipboardList },
  { href: "/admin/map", label: "Hotspot Map", icon: Map },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-ink-muted">Checking permissions...</div>;
  }

  const allowed = user && ["SUPER_ADMIN", "MODERATOR", "OFFICIAL_PARTNER"].includes(user.role);
  if (!allowed) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-300" />
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Authorized Staff Only</h1>
        <p className="mt-2 text-sm text-ink-muted">
          This administrative console requires a Moderator, Official Partner, or Super Admin account.
          Authorization is also enforced strictly on the backend API.
        </p>
        <Link href="/login" className="btn-primary mt-6">Sign in with staff account</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="lg:w-56 shrink-0">
        <div className="glass-panel rounded-2xl p-3 space-y-1">
          <div className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-soft">
            {user.role.replace("_", " ")}
          </div>
          {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${
                  active
                    ? "bg-lime-electric/15 text-lime-electric font-medium"
                    : "text-ink-muted hover:bg-white/5 hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </div>
        <p className="mt-3 px-2 text-[11px] text-ink-dim leading-relaxed">
          Independent civic platform console. Not an official police or government dashboard.
        </p>
      </aside>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
