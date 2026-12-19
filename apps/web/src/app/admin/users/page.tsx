"use client";

import React, { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface UserRow {
  id: string;
  email: string;
  full_name: string;
  role: string;
  city: string;
  is_active: boolean;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<UserRow[]>("/admin/users")
      .then(setUsers)
      .catch((e) => setError(e instanceof Error ? e.message : "Restricted to moderators and admins."));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Accounts & Roles</h1>
        <p className="text-sm text-ink-muted">RBAC roles enforced strictly by the FastAPI backend.</p>
      </div>
      {error && <p className="text-xs text-amber-300">{error}</p>}
      <div className="glass-panel overflow-x-auto rounded-2xl">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/[0.06] text-ink-dim uppercase">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">City</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-ink">{u.full_name}</td>
                <td className="px-4 py-3 text-ink-muted">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="badge border-cyan-soft/30 bg-cyan-soft/10 text-cyan-soft">{u.role}</span>
                </td>
                <td className="px-4 py-3 text-ink-muted">{u.city}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
