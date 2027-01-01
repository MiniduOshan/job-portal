import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { jobService } from "@/modules/jobs/job.service";
import { categoryService } from "@/modules/categories/category.service";
import { companyService } from "@/modules/companies/company.service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteConfig.url}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${siteConfig.url}/jobs`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteConfig.url}/categories`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteConfig.url}/companies`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteConfig.url}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteConfig.url}/contact`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteConfig.url}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const [jobs, categories, companies] = await Promise.all([
      jobService.getSitemapJobs(),
      categoryService.listPublic(),
      companyService.listPublic(),
    ]);

    const jobEntries: MetadataRoute.Sitemap = jobs.map((job) => ({
      url: `${siteConfig.url}/jobs/${job.slug}`,
      lastModified: job.updatedAt,
      changeFrequency: "daily",
      priority: 0.85,
    }));

    const categoryEntries: MetadataRoute.Sitemap = categories.map((cat) => ({
      url: `${siteConfig.url}/categories/${cat.slug}`,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const companyEntries: MetadataRoute.Sitemap = companies.map((comp) => ({
      url: `${siteConfig.url}/companies/${comp.slug}`,
      changeFrequency: "weekly",
      priority: 0.65,
    }));

    return [...staticRoutes, ...categoryEntries, ...companyEntries, ...jobEntries];
  } catch {
    return staticRoutes;
  }
}
