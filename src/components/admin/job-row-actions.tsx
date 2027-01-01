"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AdminRole, JobStatus } from "@prisma/client";
import { Archive, CheckCircle2, Pencil, Star, Trash2 } from "lucide-react";
import {
  deleteJobAction,
  toggleJobFeaturedAction,
  updateJobStatusAction,
} from "@/modules/admin/admin.actions";
import { isAdminOrAbove } from "@/modules/auth/roles";
import { cn } from "@/lib/utils";

interface JobRowActionsProps {
  jobId: string;
  title: string;
  status: JobStatus;
  isFeatured: boolean;
  role: AdminRole;
}

export function JobRowActions({ jobId, title, status, isFeatured, role }: JobRowActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function runAction(fn: () => Promise<{ ok: boolean; error?: string }>) {
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) {
        alert(res.error ?? "Action failed.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        disabled={isPending}
        title={isFeatured ? "Remove from featured" : "Mark as featured"}
        onClick={() => runAction(() => toggleJobFeaturedAction(jobId))}
        className={cn(
          "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent transition-colors hover:border-border hover:bg-surface-muted disabled:opacity-40",
          isFeatured ? "text-amber-600" : "text-muted"
        )}
      >
        <Star className={cn("h-4 w-4", isFeatured && "fill-amber-500")} />
      </button>

      {status !== "PUBLISHED" ? (
        <button
          type="button"
          disabled={isPending}
          title="Publish job"
          onClick={() => runAction(() => updateJobStatusAction(jobId, "PUBLISHED"))}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent text-success transition-colors hover:border-border hover:bg-success-soft disabled:opacity-40"
        >
          <CheckCircle2 className="h-4 w-4" />
        </button>
      ) : (
        <button
          type="button"
          disabled={isPending}
          title="Archive job"
          onClick={() => runAction(() => updateJobStatusAction(jobId, "ARCHIVED"))}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent text-muted transition-colors hover:border-border hover:bg-surface-muted hover:text-foreground disabled:opacity-40"
        >
          <Archive className="h-4 w-4" />
        </button>
      )}

      <Link
        href={`/admin/dashboard/jobs/${jobId}/edit`}
        title="Edit job"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-foreground transition-colors hover:border-border hover:bg-surface-muted"
      >
        <Pencil className="h-4 w-4" />
      </Link>

      {isAdminOrAbove(role) ? (
        <button
          type="button"
          disabled={isPending}
          title="Delete job"
          onClick={() => {
            if (window.confirm(`Permanently delete "${title}"?`)) {
              runAction(() => deleteJobAction(jobId));
            }
          }}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent text-danger transition-colors hover:border-red-200 hover:bg-danger-soft disabled:opacity-40"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
