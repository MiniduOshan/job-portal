import { z } from "zod";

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

const optionalLogoSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/uploads/") && !val.includes("..")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Logo must be an uploaded image path or a valid http(s):// URL." }
  );

export const companyFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters.")
    .max(120, "Company name must be 120 characters or fewer."),
  slug: z.string().trim().max(140).optional().or(z.literal("")),
  website: optionalUrlSchema,
  location: z.string().trim().max(120).optional().or(z.literal("")),
  description: z.string().trim().max(1500).optional().or(z.literal("")),
  logo: optionalLogoSchema,
});

export type CompanyFormInput = z.infer<typeof companyFormSchema>;
