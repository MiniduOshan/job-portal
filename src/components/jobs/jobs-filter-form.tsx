"use client";

import { jobsFormAction } from "@/config/site";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { EmploymentType, WorkMode } from "@prisma/client";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EMPLOYMENT_TYPE_LABELS, WORK_MODE_LABELS } from "@/lib/utils";

interface JobsFilterFormProps {
  categories: Array<{ name: string; slug: string }>;
  locations: string[];
  query: string;
  categorySlug: string;
  location: string;
  employmentType: EmploymentType | "";
  workMode: WorkMode | "";
  featured: boolean;
  hasFilters: boolean;
}

export function JobsFilterForm({
  categories,
  locations,
  query,
  categorySlug,
  location,
  employmentType,
  workMode,
  featured,
  hasFilters,
}: JobsFilterFormProps) {
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const [key, rawValue] of formData.entries()) {
      const value = String(rawValue).trim();
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `/jobs?${qs}` : "/jobs");
  }

  return (
    <form
      action={jobsFormAction}
      method="GET"
      onSubmit={handleSubmit}
      className="glass-panel mb-8 grid gap-3 rounded-2xl p-5 sm:grid-cols-2 lg:grid-cols-6"
    >
      <div className="lg:col-span-2">
        <label htmlFor="q" className="mb-1 block text-xs font-medium text-muted">
          Keyword or Title
        </label>
        <Input
          id="q"
          name="q"
          defaultValue={query}
          key={`q-${query}`}
          placeholder="e.g. Engineer, Designer..."
        />
      </div>

      <div>
        <label htmlFor="category" className="mb-1 block text-xs font-medium text-muted">
          Category
        </label>
        <Select
          id="category"
          name="category"
          defaultValue={categorySlug}
          key={`cat-${categorySlug}`}
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label htmlFor="location" className="mb-1 block text-xs font-medium text-muted">
          Location
        </label>
        <Input
          id="location"
          name="location"
          list="jobs-location-list"
          defaultValue={location}
          key={`loc-${location}`}
          placeholder="Any location"
        />
        <datalist id="jobs-location-list">
          {locations.map((loc) => (
            <option key={loc} value={loc} />
          ))}
        </datalist>
      </div>

      <div>
        <label htmlFor="type" className="mb-1 block text-xs font-medium text-muted">
          Type
        </label>
        <Select id="type" name="type" defaultValue={employmentType} key={`type-${employmentType}`}>
          <option value="">All types</option>
          {(Object.keys(EMPLOYMENT_TYPE_LABELS) as EmploymentType[]).map((key) => (
            <option key={key} value={key}>
              {EMPLOYMENT_TYPE_LABELS[key]}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label htmlFor="mode" className="mb-1 block text-xs font-medium text-muted">
          Work Mode
        </label>
        <Select id="mode" name="mode" defaultValue={workMode} key={`mode-${workMode}`}>
          <option value="">Any mode</option>
          {(Object.keys(WORK_MODE_LABELS) as WorkMode[]).map((key) => (
            <option key={key} value={key}>
              {WORK_MODE_LABELS[key]}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:col-span-2 lg:col-span-6">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
          <input
            type="checkbox"
            name="featured"
            value="true"
            defaultChecked={featured}
            key={`feat-${featured}`}
            className="h-4 w-4 rounded border-border-strong accent-primary"
          />
          Featured roles only
        </label>

        <div className="flex items-center gap-2">
          {hasFilters ? (
            <Link
              href="/jobs"
              className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-surface px-3 text-xs font-medium text-muted hover:bg-surface-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear filters
            </Link>
          ) : null}
          <Button type="submit" size="sm" className="h-9 px-5">
            Apply Filters
          </Button>
        </div>
      </div>
    </form>
  );
}
