"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { EmploymentType, JobStatus, WorkMode } from "@prisma/client";
import { AlertCircle, ArrowLeft, Loader2, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EMPLOYMENT_TYPE_LABELS,
  JOB_STATUS_LABELS,
  WORK_MODE_LABELS,
  slugify,
} from "@/lib/utils";
import { createJobAction, updateJobAction } from "@/modules/admin/admin.actions";

export interface JobFormValues {
  title: string;
  slug: string;
  summary: string;
  description: string;
  requirements: string;
  categoryId: string;
  companyId: string;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  salary: string;
  applicationUrl: string;
  contactEmail: string;
  contactPhone: string;
  status: JobStatus;
  isFeatured: boolean;
  expiresAt: string;
  seoTitle: string;
  seoDescription: string;
  tagsInput: string;
}

interface JobFormProps {
  jobId?: string;
  initialValues?: Partial<JobFormValues>;
  categories: Array<{ id: string; name: string }>;
  companies: Array<{ id: string; name: string }>;
}

const DEFAULT_VALUES: JobFormValues = {
  title: "",
  slug: "",
  summary: "",
  description: "",
  requirements: "",
  categoryId: "",
  companyId: "",
  location: "",
  employmentType: "FULL_TIME",
  workMode: "ONSITE",
  salary: "",
  applicationUrl: "",
  contactEmail: "",
  contactPhone: "",
  status: "DRAFT",
  isFeatured: false,
  expiresAt: "",
  seoTitle: "",
  seoDescription: "",
  tagsInput: "",
};

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-xs font-medium text-danger">{errors[0]}</p>;
}

export function JobForm({ jobId, initialValues, categories, companies }: JobFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState<JobFormValues>({
    ...DEFAULT_VALUES,
    ...initialValues,
    categoryId: initialValues?.categoryId || categories[0]?.id || "",
  });
  const [slugTouched, setSlugTouched] = useState(Boolean(initialValues?.slug));
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});

  function updateField<K extends keyof JobFormValues>(key: K, value: JobFormValues[K]) {
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title" && !slugTouched && typeof value === "string") {
        next.slug = slugify(value);
      }
      return next;
    });
  }

  function submitWithStatus(overrideStatus?: JobStatus) {
    setError(null);
    setFieldErrors({});
    const payload: JobFormValues = overrideStatus
      ? { ...values, status: overrideStatus }
      : values;

    startTransition(async () => {
      const result = jobId
        ? await updateJobAction(jobId, payload)
        : await createJobAction(payload);

      if (!result.ok) {
        setError(result.error ?? "Unable to save job.");
        setFieldErrors(result.fieldErrors ?? {});
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      router.push("/admin/dashboard/jobs");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitWithStatus();
      }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/dashboard/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to jobs
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => submitWithStatus("DRAFT")}
          >
            <Save className="h-4 w-4" />
            Save Draft
          </Button>
          <Button
            type="button"
            disabled={isPending}
            onClick={() => submitWithStatus("PUBLISHED")}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {jobId ? "Save & Publish" : "Publish Now"}
          </Button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-red-200 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main Content Column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vacancy Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Job Title *</Label>
                <Input
                  id="title"
                  value={values.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Senior Full-Stack Engineer"
                  required
                  className="mt-1.5"
                />
                <FieldError errors={fieldErrors.title} />
              </div>

              <div>
                <Label htmlFor="slug">URL Slug</Label>
                <Input
                  id="slug"
                  value={values.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    updateField("slug", e.target.value);
                  }}
                  placeholder="senior-full-stack-engineer"
                  className="mt-1.5 font-mono text-xs"
                />
                <p className="mt-1 text-xs text-muted">
                  Public URL: <code>/jobs/{values.slug || "your-job-slug"}</code>
                </p>
                <FieldError errors={fieldErrors.slug} />
              </div>

              <div>
                <Label htmlFor="summary">Short Summary (Lead Paragraph)</Label>
                <Textarea
                  id="summary"
                  value={values.summary}
                  onChange={(e) => updateField("summary", e.target.value)}
                  placeholder="One or two sentences shown on listing cards and at the top of the article."
                  className="mt-1.5 min-h-[75px]"
                />
                <FieldError errors={fieldErrors.summary} />
              </div>

              <div>
                <Label htmlFor="description">Full Description *</Label>
                <Textarea
                  id="description"
                  value={values.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe the role, responsibilities, and team. Separate paragraphs with a blank line; prefix bullets with '- '."
                  className="mt-1.5 min-h-[200px]"
                  required
                />
                <FieldError errors={fieldErrors.description} />
              </div>

              <div>
                <Label htmlFor="requirements">Requirements &amp; Qualifications</Label>
                <Textarea
                  id="requirements"
                  value={values.requirements}
                  onChange={(e) => updateField("requirements", e.target.value)}
                  placeholder="- 3+ years experience with TypeScript&#10;- Strong PostgreSQL fundamentals"
                  className="mt-1.5 min-h-[140px]"
                />
                <FieldError errors={fieldErrors.requirements} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Application &amp; Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="applicationUrl">External Application URL</Label>
                <Input
                  id="applicationUrl"
                  type="url"
                  value={values.applicationUrl}
                  onChange={(e) => updateField("applicationUrl", e.target.value)}
                  placeholder="https://company.com/careers/apply"
                  className="mt-1.5"
                />
                <FieldError errors={fieldErrors.applicationUrl} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="contactEmail">Employer Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={values.contactEmail}
                    onChange={(e) => updateField("contactEmail", e.target.value)}
                    placeholder="careers@company.com"
                    className="mt-1.5"
                  />
                  <FieldError errors={fieldErrors.contactEmail} />
                </div>
                <div>
                  <Label htmlFor="contactPhone">Employer Contact Phone</Label>
                  <Input
                    id="contactPhone"
                    type="tel"
                    value={values.contactPhone}
                    onChange={(e) => updateField("contactPhone", e.target.value)}
                    placeholder="+94 11 555 0100"
                    className="mt-1.5"
                  />
                  <FieldError errors={fieldErrors.contactPhone} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SEO Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="seoTitle">SEO Title Override</Label>
                <Input
                  id="seoTitle"
                  value={values.seoTitle}
                  onChange={(e) => updateField("seoTitle", e.target.value)}
                  placeholder="Leave blank to use job title and company name"
                  className="mt-1.5"
                />
                <FieldError errors={fieldErrors.seoTitle} />
              </div>
              <div>
                <Label htmlFor="seoDescription">Meta Description Override</Label>
                <Textarea
                  id="seoDescription"
                  value={values.seoDescription}
                  onChange={(e) => updateField("seoDescription", e.target.value)}
                  placeholder="Concise summary for search engines (recommended under 160 characters)."
                  className="mt-1.5 min-h-[80px]"
                />
                <FieldError errors={fieldErrors.seoDescription} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Metadata Column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publishing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  id="status"
                  value={values.status}
                  onChange={(e) => updateField("status", e.target.value as JobStatus)}
                  className="mt-1.5"
                >
                  {(Object.keys(JOB_STATUS_LABELS) as JobStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {JOB_STATUS_LABELS[st]}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="expiresAt">Closing / Expiry Date</Label>
                <Input
                  id="expiresAt"
                  type="date"
                  value={values.expiresAt}
                  onChange={(e) => updateField("expiresAt", e.target.value)}
                  className="mt-1.5"
                />
                <p className="mt-1 text-xs text-muted">
                  Expired roles automatically disappear from public listings.
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-md border border-border bg-surface-muted/60 p-3 text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={values.isFeatured}
                  onChange={(e) => updateField("isFeatured", e.target.checked)}
                  className="h-4 w-4 rounded border-border-strong accent-primary"
                />
                Feature on homepage
              </label>

              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {jobId ? "Update Job" : "Save Job"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Classification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="categoryId">Category *</Label>
                <Select
                  id="categoryId"
                  value={values.categoryId}
                  onChange={(e) => updateField("categoryId", e.target.value)}
                  required
                  className="mt-1.5"
                >
                  <option value="">Select category...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
                <FieldError errors={fieldErrors.categoryId} />
              </div>

              <div>
                <Label htmlFor="companyId">Company</Label>
                <Select
                  id="companyId"
                  value={values.companyId}
                  onChange={(e) => updateField("companyId", e.target.value)}
                  className="mt-1.5"
                >
                  <option value="">Direct Employer (None)</option>
                  {companies.map((comp) => (
                    <option key={comp.id} value={comp.id}>
                      {comp.name}
                    </option>
                  ))}
                </Select>
                <FieldError errors={fieldErrors.companyId} />
              </div>

              <div>
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={values.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="e.g. Colombo, Sri Lanka or Remote"
                  required
                  className="mt-1.5"
                />
                <FieldError errors={fieldErrors.location} />
              </div>

              <div>
                <Label htmlFor="employmentType">Employment Type</Label>
                <Select
                  id="employmentType"
                  value={values.employmentType}
                  onChange={(e) =>
                    updateField("employmentType", e.target.value as EmploymentType)
                  }
                  className="mt-1.5"
                >
                  {(Object.keys(EMPLOYMENT_TYPE_LABELS) as EmploymentType[]).map((type) => (
                    <option key={type} value={type}>
                      {EMPLOYMENT_TYPE_LABELS[type]}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="workMode">Work Mode</Label>
                <Select
                  id="workMode"
                  value={values.workMode}
                  onChange={(e) => updateField("workMode", e.target.value as WorkMode)}
                  className="mt-1.5"
                >
                  {(Object.keys(WORK_MODE_LABELS) as WorkMode[]).map((mode) => (
                    <option key={mode} value={mode}>
                      {WORK_MODE_LABELS[mode]}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="salary">Salary / Compensation (LKR)</Label>
                <Input
                  id="salary"
                  value={values.salary}
                  onChange={(e) => updateField("salary", e.target.value)}
                  placeholder="e.g. LKR 250,000 – 400,000 / month"
                  className="mt-1.5"
                />
                <FieldError errors={fieldErrors.salary} />
              </div>

              <div>
                <Label htmlFor="tagsInput">Tags (comma-separated)</Label>
                <Input
                  id="tagsInput"
                  value={values.tagsInput}
                  onChange={(e) => updateField("tagsInput", e.target.value)}
                  placeholder="TypeScript, Next.js, Senior"
                  className="mt-1.5"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
