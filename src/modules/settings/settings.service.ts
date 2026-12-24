import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isMockMode, mockStore } from "@/lib/mock-data";
import { siteConfig } from "@/config/site";

export const siteSettingsSchema = z.object({
  site_name: z.string().trim().min(2, "Site name is required.").max(80),
  site_tagline: z.string().trim().max(160),
  site_description: z.string().trim().max(320),
  contact_email: z.string().trim().email("Please enter a valid contact email."),
  announcement_banner: z.string().trim().max(240).optional().or(z.literal("")),
});

export type SiteSettingsMap = z.infer<typeof siteSettingsSchema>;

const DEFAULTS: SiteSettingsMap = {
  site_name: siteConfig.name,
  site_tagline: siteConfig.tagline,
  site_description: siteConfig.description,
  contact_email: "hello@jobdispatch.local",
  announcement_banner: "",
};

export const settingsService = {
  async getAll(): Promise<SiteSettingsMap> {
    if (isMockMode()) return mockStore.getSettings();
    try {
      const rows = await prisma.siteSetting.findMany();
      const map = new Map(rows.map((r) => [r.key, r.value]));
      return {
        site_name: map.get("site_name") ?? DEFAULTS.site_name,
        site_tagline: map.get("site_tagline") ?? DEFAULTS.site_tagline,
        site_description: map.get("site_description") ?? DEFAULTS.site_description,
        contact_email: map.get("contact_email") ?? DEFAULTS.contact_email,
        announcement_banner: map.get("announcement_banner") ?? DEFAULTS.announcement_banner,
      };
    } catch {
      return DEFAULTS;
    }
  },

  async saveAll(input: SiteSettingsMap) {
    const data = siteSettingsSchema.parse(input);
    if (isMockMode()) return mockStore.saveSettings(data);
    const entries = Object.entries(data) as Array<[keyof SiteSettingsMap, string | undefined]>;
    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.siteSetting.upsert({
          where: { key },
          update: { value: value ?? "" },
          create: { key, value: value ?? "" },
        })
      )
    );
    return data;
  },
};
