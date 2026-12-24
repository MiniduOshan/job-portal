import { z } from "zod";

export const jobStatusEnum = z.enum(["DRAFT", "PUBLISHED", "EXPIRED", "ARCHIVED"]);
export const employmentTypeEnum = z.enum([
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "FREELANCE",
  "TEMPORARY",
]);
export const workModeEnum = z.enum(["ONSITE", "REMOTE", "HYBRID"]);

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid http:// or https:// URL." }
  );

const optionalEmailSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine((val) => !val || z.string().email().safeParse(val).success, {
    message: "Please enter a valid email address.",
  });

export const jobFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Job title must be at least 3 characters.")
    .max(160, "Job title must be 160 characters or fewer."),
  slug: z
    .string()
    .trim()
    .max(180, "Slug must be 180 characters or fewer.")
    .optional()
    .or(z.literal("")),
  summary: z.string().trim().max(320, "Summary must be 320 characters or fewer.").optional().or(z.literal("")),
  description: z.string().trim().min(20, "Job description must be at least 20 characters."),
  requirements: z.string().trim().optional().or(z.literal("")),
  categoryId: z.string().uuid("Please select a valid category."),
  companyId: z.string().uuid("Invalid company selection.").optional().or(z.literal("")),
  location: z
    .string()
    .trim()
    .min(2, "Location is required.")
    .max(120, "Location must be 120 characters or fewer."),
  employmentType: employmentTypeEnum.default("FULL_TIME"),
  workMode: workModeEnum.default("ONSITE"),
  salary: z.string().trim().max(100, "Salary text is too long.").optional().or(z.literal("")),
  applicationUrl: optionalUrlSchema,
  contactEmail: optionalEmailSchema,
  contactPhone: z.string().trim().max(40, "Phone number is too long.").optional().or(z.literal("")),
  status: jobStatusEnum.default("DRAFT"),
  isFeatured: z.boolean().default(false),
  expiresAt: z.string().trim().optional().or(z.literal("")),
  seoTitle: z.string().trim().max(160, "SEO title must be 160 characters or fewer.").optional().or(z.literal("")),
  seoDescription: z
    .string()
    .trim()
    .max(300, "SEO description must be 300 characters or fewer.")
    .optional()
    .or(z.literal("")),
  tagsInput: z.string().trim().optional().or(z.literal("")),
});

export type JobFormInput = z.infer<typeof jobFormSchema>;
