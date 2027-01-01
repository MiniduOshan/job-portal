"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AdminRole } from "@prisma/client";
import { AlertCircle, CheckCircle2, Loader2, Shield, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { createAdminUserAction, updateAdminRoleAction } from "@/modules/admin/admin.actions";
import { formatDate } from "@/lib/utils";

type StaffRole = "ADMIN" | "EDITOR";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  createdAt: Date | string;
  _count: { jobs: number };
}

interface AdminUsersManagerProps {
  users: AdminUserRow[];
  currentUserId: string;
}

export function AdminUsersManager({ users, currentUserId }: AdminUsersManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<StaffRole>("EDITOR");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await createAdminUserAction({ name, email, password, role });
      if (!res.ok) {
        setMessage({ type: "err", text: res.error ?? "Unable to create user." });
        return;
      }
      setName("");
      setEmail("");
      setPassword("");
      setRole("EDITOR");
      setMessage({ type: "ok", text: "Staff account created." });
      router.refresh();
    });
  }

  function handleRoleChange(userId: string, nextRole: AdminRole) {
    setMessage(null);
    startTransition(async () => {
      const res = await updateAdminRoleAction(userId, nextRole);
      if (!res.ok) {
        setMessage({ type: "err", text: res.error ?? "Unable to update role." });
        return;
      }
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
          Manage Admins &amp; Editors
        </CardTitle>
        <CardDescription>
          Visible only to <strong>Super Admins</strong>. Add staff accounts and manage{" "}
          <strong>ADMIN</strong> / <strong>EDITOR</strong> roles. Super Admin accounts are locked
          and cannot be modified here.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {message ? (
          <div
            role="status"
            className={
              message.type === "ok"
                ? "flex items-center gap-2 rounded-lg border border-emerald-200 bg-success-soft px-3 py-2 text-sm text-success"
                : "flex items-center gap-2 rounded-lg border border-red-200 bg-danger-soft px-3 py-2 text-sm text-danger"
            }
          >
            {message.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        ) : null}

        <form
          onSubmit={handleCreate}
          className="grid gap-3 rounded-xl border border-border bg-surface-muted/60 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1fr_130px_auto]"
        >
          <div>
            <Label htmlFor="staff-name" className="text-xs">
              Name
            </Label>
            <Input
              id="staff-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              required
              className="mt-1 h-9"
            />
          </div>
          <div>
            <Label htmlFor="staff-email" className="text-xs">
              Email
            </Label>
            <Input
              id="staff-email"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@yourdomain.com"
              required
              className="mt-1 h-9"
            />
          </div>
          <div>
            <Label htmlFor="staff-password" className="text-xs">
              Temp Password
            </Label>
            <Input
              id="staff-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 chars"
              minLength={8}
              required
              className="mt-1 h-9"
            />
          </div>
          <div>
            <Label htmlFor="staff-role" className="text-xs">
              Role
            </Label>
            <Select
              id="staff-role"
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              className="mt-1 h-9 text-xs"
            >
              <option value="EDITOR">EDITOR</option>
              <option value="ADMIN">ADMIN</option>
            </Select>
          </div>
          <div className="flex items-end">
            <Button type="submit" size="sm" className="h-9 w-full px-4" disabled={isPending}>
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UserPlus className="h-3.5 w-3.5" />
              )}
              Add
            </Button>
          </div>
        </form>

        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/70 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">User</th>
                <th className="px-4 py-2.5 font-semibold">Role</th>
                <th className="px-4 py-2.5 font-semibold">Jobs</th>
                <th className="px-4 py-2.5 font-semibold">Added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-white">
              {users.map((u) => {
                const isSelf = u.id === currentUserId;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">{u.name}</p>
                        {isSelf ? <Badge variant="default">You</Badge> : null}
                      </div>
                      <p className="text-xs text-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      {u.role === "SUPER_ADMIN" ? (
                        <Badge variant="featured">Super Admin</Badge>
                      ) : (
                        <Select
                          aria-label={`Role for ${u.email}`}
                          value={u.role}
                          disabled={isPending || isSelf}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as StaffRole)}
                          className="h-8 w-28 text-xs"
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="EDITOR">EDITOR</option>
                        </Select>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                      {u._count.jobs}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                      {formatDate(u.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
