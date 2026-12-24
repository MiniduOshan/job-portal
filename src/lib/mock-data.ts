import type { AdminRole, EmploymentType, JobStatus, WorkMode } from "@prisma/client";
import { slugify } from "@/lib/utils";
import type {
  AdminJobFilters,
  DashboardMetrics,
  JobWithRelations,
  PaginatedResult,
  PublicJobFilters,
} from "@/modules/jobs/job.types";
import type { JobFormInput } from "@/modules/jobs/job.schema";
import type { CategoryFormInput } from "@/modules/categories/category.schema";
import type { CompanyFormInput } from "@/modules/companies/company.schema";
import type { SiteSettingsMap } from "@/modules/settings/settings.service";

export function isMockMode(): boolean {
  return process.env.USE_MOCK_DATA === "true";
}

interface MockCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockCompany {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  website: string | null;
  location: string | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockTag {
  id: string;
  name: string;
  slug: string;
}

interface MockJobRecord {
  id: string;
  categoryId: string;
  companyId: string | null;
  adminId: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string;
  requirements: string | null;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  salary: string | null;
  applicationUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  status: JobStatus;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  viewCount: number;
  publishedAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  tagSlugs: string[];
}

export interface MockAdmin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

interface MockStore {
  admin: MockAdmin;
  categories: MockCategory[];
  companies: MockCompany[];
  tags: MockTag[];
  jobs: MockJobRecord[];
  settings: SiteSettingsMap;
}

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function createInitialStore(): MockStore {
  const now = new Date();
  const admin: MockAdmin = {
    id: "00000000-0000-4000-8000-000000000001",
    email: process.env.SEED_ADMIN_EMAIL || "admin@jobdispatch.local",
    name: process.env.SEED_ADMIN_NAME || "Site Administrator",
    role: "ADMIN",
  };

  const categories: MockCategory[] = [
    {
      id: "10000000-0000-4000-8000-000000000001",
      name: "Software Engineering",
      slug: "software-engineering",
      description: "Full-stack, backend, frontend, mobile, and systems engineering roles.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "10000000-0000-4000-8000-000000000002",
      name: "Product & Design",
      slug: "product-design",
      description: "Product management, UI/UX design, research, and design systems.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "10000000-0000-4000-8000-000000000003",
      name: "Data & Analytics",
      slug: "data-analytics",
      description: "Data science, BI, analytics engineering, and machine learning roles.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "10000000-0000-4000-8000-000000000004",
      name: "Marketing & Media",
      slug: "marketing-media",
      description: "Content strategy, editorial, SEO, growth, and brand marketing.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "10000000-0000-4000-8000-000000000005",
      name: "Operations & Finance",
      slug: "operations-finance",
      description: "Business operations, accounting, legal, and people operations.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "10000000-0000-4000-8000-000000000006",
      name: "Cloud & DevOps",
      slug: "cloud-devops",
      description: "Site reliability, cloud infrastructure, platform engineering, and security.",
      createdAt: now,
      updatedAt: now,
    },
  ];

  const companies: MockCompany[] = [
    {
      id: "20000000-0000-4000-8000-000000000001",
      name: "Northstar Digital",
      slug: "northstar-digital",
      logo: null,
      website: "https://northstardigital.example.com",
      location: "Colombo, Sri Lanka",
      description:
        "Northstar Digital builds modern editorial publishing platforms and cloud-native web software for global media brands.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "20000000-0000-4000-8000-000000000002",
      name: "Harborline Logistics",
      slug: "harborline-logistics",
      logo: null,
      website: "https://harborline.example.com",
      location: "Galle, Sri Lanka",
      description:
        "Maritime supply chain and freight intelligence platform serving ports across Asia-Pacific.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "20000000-0000-4000-8000-000000000003",
      name: "Veridian Health Labs",
      slug: "veridian-health",
      logo: null,
      website: "https://veridianhealth.example.com",
      location: "Kandy, Sri Lanka",
      description:
        "Clinical data infrastructure helping hospitals streamline diagnostics and patient communication.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "20000000-0000-4000-8000-000000000004",
      name: "CivicGrid Energy",
      slug: "civicgrid-energy",
      logo: null,
      website: "https://civicgrid.example.com",
      location: "Remote",
      description:
        "Distributed renewable energy analytics for municipalities and commercial microgrids.",
      createdAt: now,
      updatedAt: now,
    },
  ];

  const tags: MockTag[] = [
    "TypeScript",
    "Next.js",
    "PostgreSQL",
    "Remote Friendly",
    "Senior",
    "Entry Level",
    "Design Systems",
    "Docker",
    "Analytics",
    "SEO",
  ].map((name, i) => ({
    id: `30000000-0000-4000-8000-00000000000${i}`,
    name,
    slug: slugify(name),
  }));

  const jobs: MockJobRecord[] = [
    {
      id: "40000000-0000-4000-8000-000000000001",
      title: "Senior Full-Stack Engineer (Next.js & PostgreSQL)",
      slug: "senior-full-stack-engineer-northstar",
      categoryId: categories[0].id,
      companyId: companies[0].id,
      adminId: admin.id,
      summary:
        "Lead architecture for high-traffic editorial publishing products using Next.js App Router, Prisma, and PostgreSQL.",
      description: `Northstar Digital is looking for a Senior Full-Stack Engineer to join our core platform group. You will architect and maintain fast, SEO-first publishing applications used by millions of readers every month.

In this role you will collaborate directly with editorial product managers, designers, and infrastructure engineers to ship reliable features on a clean modular-monolith architecture.

What you will do:
- Design and build resilient Next.js App Router pages, Server Actions, and REST APIs.
- Model relational schemas and optimize PostgreSQL queries with Prisma ORM.
- Drive core web vitals, caching strategy, and accessibility standards across the site.
- Mentor mid-level engineers through pragmatic code reviews and technical specs.`,
      requirements: `- 5+ years building production web applications with TypeScript and React.
- Strong command of PostgreSQL, schema design, and indexing.
- Experience with Next.js App Router, Tailwind CSS, and server-side rendering.
- Familiarity with Docker, Nginx, and automated CI/CD pipelines.
- Clear written communication and a bias for simple, maintainable systems.`,
      location: "Colombo, Sri Lanka",
      employmentType: "FULL_TIME",
      workMode: "HYBRID",
      salary: "LKR 450,000 – 650,000 / month",
      applicationUrl: "https://northstardigital.example.com/careers/senior-fullstack",
      contactEmail: "careers@northstardigital.example.com",
      contactPhone: null,
      status: "PUBLISHED",
      isFeatured: true,
      seoTitle: null,
      seoDescription: null,
      publishedAt: daysFromNow(-2),
      expiresAt: daysFromNow(28),
      createdAt: daysFromNow(-2),
      updatedAt: daysFromNow(-1),
      viewCount: 342,
      tagSlugs: ["typescript", "next-js", "postgresql", "senior"],
    },
    {
      id: "40000000-0000-4000-8000-000000000002",
      title: "Product Designer — Design Systems",
      slug: "product-designer-design-systems-veridian",
      categoryId: categories[1].id,
      companyId: companies[2].id,
      adminId: admin.id,
      summary:
        "Shape our accessible component library and clinical dashboard experience across web platforms.",
      description: `Veridian Health Labs is hiring a Product Designer focused on design systems and interaction clarity. Our interfaces support busy clinicians who rely on readable, low-friction tools every day.

You will partner with frontend engineers to maintain tokens, WCAG AA+ contrast standards, and reusable Figma-to-code component specs.`,
      requirements: `- 3+ years designing complex web applications and component libraries.
- Deep fluency in Figma variables, typography hierarchy, and accessibility audits.
- Working understanding of HTML, CSS, and Tailwind design tokens.
- Portfolio showcasing clear information architecture and responsive layouts.`,
      location: "Kandy, Sri Lanka",
      employmentType: "FULL_TIME",
      workMode: "REMOTE",
      salary: "LKR 300,000 – 450,000 / month",
      applicationUrl: "https://veridianhealth.example.com/jobs/design-systems",
      contactEmail: "talent@veridianhealth.example.com",
      contactPhone: null,
      status: "PUBLISHED",
      isFeatured: true,
      seoTitle: null,
      seoDescription: null,
      publishedAt: daysFromNow(-4),
      expiresAt: daysFromNow(24),
      createdAt: daysFromNow(-4),
      updatedAt: daysFromNow(-2),
      viewCount: 218,
      tagSlugs: ["design-systems", "remote-friendly"],
    },
    {
      id: "40000000-0000-4000-8000-000000000003",
      title: "Platform & DevOps Engineer",
      slug: "platform-devops-engineer-harborline",
      categoryId: categories[5].id,
      companyId: companies[1].id,
      adminId: admin.id,
      summary:
        "Own containerized deployments, observability, and PostgreSQL reliability for APAC maritime systems.",
      description: `Harborline Logistics processes real-time vessel schedules and freight manifests across 18 regional ports. We need a pragmatic Platform Engineer to keep our Docker-based services, reverse proxies, and databases fast and resilient.

You will automate deployments, strengthen backup/restore drills, and work closely with backend developers on performance bottlenecks.`,
      requirements: `- 3+ years operating Linux servers, Docker, Nginx, and managed PostgreSQL.
- Hands-on experience with GitHub Actions CI/CD and TLS certificate automation.
- Comfort with monitoring, log aggregation, and incident response.
- Strong understanding of cloud networking, DNS, and Cloudflare edge caching.`,
      location: "Colombo, Sri Lanka",
      employmentType: "FULL_TIME",
      workMode: "HYBRID",
      salary: "LKR 400,000 – 580,000 / month",
      applicationUrl: "https://harborline.example.com/careers/platform-engineer",
      contactEmail: null,
      contactPhone: null,
      status: "PUBLISHED",
      isFeatured: true,
      seoTitle: null,
      seoDescription: null,
      publishedAt: daysFromNow(-1),
      expiresAt: daysFromNow(30),
      createdAt: daysFromNow(-1),
      updatedAt: daysFromNow(-1),
      viewCount: 164,
      tagSlugs: ["docker", "postgresql", "senior"],
    },
    {
      id: "40000000-0000-4000-8000-000000000004",
      title: "Analytics Engineer",
      slug: "analytics-engineer-civicgrid",
      categoryId: categories[2].id,
      companyId: companies[3].id,
      adminId: admin.id,
      summary:
        "Build clean SQL data marts and forecasting pipelines for municipal renewable energy grids.",
      description: `CivicGrid Energy empowers city planners to balance solar, wind, and battery storage. As an Analytics Engineer, you will transform raw telemetry feeds into trustworthy reporting datasets that inform real infrastructure decisions.`,
      requirements: `- Strong SQL modeling skills and experience with PostgreSQL or warehouse engines.
- Proficiency in Python or TypeScript for ETL orchestration and data quality checks.
- Experience translating stakeholder questions into clear KPIs and dashboards.`,
      location: "Remote",
      employmentType: "FULL_TIME",
      workMode: "REMOTE",
      salary: "LKR 320,000 – 480,000 / month",
      applicationUrl: "https://civicgrid.example.com/careers/analytics-engineer",
      contactEmail: "jobs@civicgrid.example.com",
      contactPhone: null,
      status: "PUBLISHED",
      isFeatured: false,
      seoTitle: null,
      seoDescription: null,
      publishedAt: daysFromNow(-5),
      expiresAt: daysFromNow(20),
      createdAt: daysFromNow(-5),
      updatedAt: daysFromNow(-3),
      viewCount: 95,
      tagSlugs: ["analytics", "postgresql", "remote-friendly"],
    },
    {
      id: "40000000-0000-4000-8000-000000000005",
      title: "Technical Content & SEO Strategist",
      slug: "technical-content-seo-strategist-northstar",
      categoryId: categories[3].id,
      companyId: companies[0].id,
      adminId: admin.id,
      summary:
        "Lead editorial SEO, structured data standards, and content growth across our publishing network.",
      description: `We are seeking a sharp Technical Content & SEO Strategist who understands both journalism and modern search mechanics. You will partner with editors to craft high-authority guides, improve internal linking, and validate structured data markup.`,
      requirements: `- 2+ years in editorial SEO, content marketing, or digital publishing.
- Practical familiarity with Schema.org structured data, XML sitemaps, and Search Console.
- Clear, crisp writing and editing abilities.`,
      location: "Colombo, Sri Lanka",
      employmentType: "PART_TIME",
      workMode: "REMOTE",
      salary: "LKR 150,000 – 220,000 / month",
      applicationUrl: null,
      contactEmail: "editorial@northstardigital.example.com",
      contactPhone: "+94 11 555 0148",
      status: "PUBLISHED",
      isFeatured: false,
      seoTitle: null,
      seoDescription: null,
      publishedAt: daysFromNow(-3),
      expiresAt: daysFromNow(18),
      createdAt: daysFromNow(-3),
      updatedAt: daysFromNow(-2),
      viewCount: 77,
      tagSlugs: ["seo", "remote-friendly"],
    },
    {
      id: "40000000-0000-4000-8000-000000000006",
      title: "Junior Operations Coordinator",
      slug: "junior-operations-coordinator-harborline",
      categoryId: categories[4].id,
      companyId: companies[1].id,
      adminId: admin.id,
      summary:
        "Support daily dispatch documentation, vendor onboarding, and cross-office scheduling.",
      description: `Great opportunity for an organized early-career professional interested in global logistics and operations. You will coordinate documentation between freight teams, verify supplier records, and maintain weekly status reports.`,
      requirements: `- Bachelor's degree in business, supply chain, or related field (or equivalent experience).
- Strong spreadsheet skills and attention to detail.
- Clear written and verbal communication in English.`,
      location: "Galle, Sri Lanka",
      employmentType: "INTERNSHIP",
      workMode: "ONSITE",
      salary: "LKR 65,000 – 95,000 / month",
      applicationUrl: null,
      contactEmail: "ops-hiring@harborline.example.com",
      contactPhone: null,
      status: "PUBLISHED",
      isFeatured: false,
      seoTitle: null,
      seoDescription: null,
      publishedAt: daysFromNow(-6),
      expiresAt: daysFromNow(15),
      createdAt: daysFromNow(-6),
      updatedAt: daysFromNow(-4),
      viewCount: 61,
      tagSlugs: ["entry-level"],
    },
    {
      id: "40000000-0000-4000-8000-000000000007",
      title: "Staff Security Engineer (Draft Announcement)",
      slug: "staff-security-engineer-draft",
      categoryId: categories[5].id,
      companyId: companies[2].id,
      adminId: admin.id,
      summary: "Draft vacancy awaiting final compensation approval before publishing.",
      description: `Internal draft: Lead application security reviews, threat modeling, and compliance automation across Veridian Health Labs.`,
      requirements: `- 7+ years in application or infrastructure security.`,
      location: "Kandy, Sri Lanka",
      employmentType: "FULL_TIME",
      workMode: "REMOTE",
      salary: null,
      applicationUrl: null,
      contactEmail: null,
      contactPhone: null,
      status: "DRAFT",
      isFeatured: false,
      seoTitle: null,
      seoDescription: null,
      publishedAt: null,
      expiresAt: null,
      createdAt: daysFromNow(-1),
      updatedAt: daysFromNow(-1),
      viewCount: 0,
      tagSlugs: ["senior", "remote-friendly"],
    },
    {
      id: "40000000-0000-4000-8000-000000000008",
      title: "Frontend Accessibility Contractor (Closed)",
      slug: "frontend-accessibility-contractor-expired",
      categoryId: categories[0].id,
      companyId: companies[3].id,
      adminId: admin.id,
      summary:
        "Completed contract role retained in the CMS to demonstrate automatic expiry filtering.",
      description: `Historical listing: Conducted WCAG 2.2 AA audit across public energy dashboards.`,
      requirements: `- Experience with ARIA, keyboard navigation, and screen reader testing.`,
      location: "Remote",
      employmentType: "CONTRACT",
      workMode: "REMOTE",
      salary: "LKR 4,500 / hour",
      applicationUrl: null,
      contactEmail: null,
      contactPhone: null,
      status: "EXPIRED",
      isFeatured: false,
      seoTitle: null,
      seoDescription: null,
      publishedAt: daysFromNow(-45),
      expiresAt: daysFromNow(-10),
      createdAt: daysFromNow(-45),
      updatedAt: daysFromNow(-10),
      viewCount: 189,
      tagSlugs: ["typescript", "remote-friendly"],
    },
  ];

  const settings: SiteSettingsMap = {
    site_name: "JobDispatch",
    site_tagline: "Curated career announcements and open roles published daily.",
    site_description:
      "JobDispatch is an editorial job publishing platform connecting readers with verified vacancies and direct employer application links.",
    contact_email: "hello@jobdispatch.local",
    announcement_banner:
      "UI Preview Mode — sample vacancies loaded locally without PostgreSQL.",
  };

  return { admin, categories, companies, tags, jobs, settings };
}

const globalForMock = globalThis as unknown as { __jobPortalMockStoreV2?: MockStore };

function getStore(): MockStore {
  if (!globalForMock.__jobPortalMockStoreV2) {
    globalForMock.__jobPortalMockStoreV2 = createInitialStore();
  }
  return globalForMock.__jobPortalMockStoreV2;
}

function hydrateJob(record: MockJobRecord): JobWithRelations {
  const store = getStore();
  const category = store.categories.find((c) => c.id === record.categoryId) ?? store.categories[0];
  const company = record.companyId
    ? store.companies.find((c) => c.id === record.companyId) ?? null
    : null;

  return {
    ...record,
    category: { id: category.id, name: category.name, slug: category.slug },
    company: company
      ? {
          id: company.id,
          name: company.name,
          slug: company.slug,
          logo: company.logo,
          website: company.website,
          location: company.location,
          description: company.description,
        }
      : null,
    admin: { id: store.admin.id, name: store.admin.name, email: store.admin.email },
    tags: record.tagSlugs
      .map((slug) => store.tags.find((t) => t.slug === slug))
      .filter((t): t is MockTag => Boolean(t))
      .map((t) => ({
        jobId: record.id,
        tagId: t.id,
        tag: { id: t.id, name: t.name, slug: t.slug },
      })),
  };
}

function isRecordActive(job: MockJobRecord): boolean {
  if (job.status !== "PUBLISHED") return false;
  if (job.expiresAt && job.expiresAt.getTime() <= Date.now()) return false;
  return true;
}

function ensureTagSlugs(raw?: string): string[] {
  if (!raw) return [];
  const store = getStore();
  const slugs: string[] = [];
  for (const part of raw.split(",")) {
    const name = part.trim();
    if (!name) continue;
    const slug = slugify(name);
    if (!slug || slugs.includes(slug)) continue;
    if (!store.tags.some((t) => t.slug === slug)) {
      store.tags.push({ id: crypto.randomUUID(), name, slug });
    }
    slugs.push(slug);
  }
  return slugs.slice(0, 12);
}

function parseExpiry(raw?: string): Date | null {
  if (!raw) return null;
  const iso = raw.length === 10 ? `${raw}T23:59:59.000Z` : raw;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const mockStore = {
  getAdmin(): MockAdmin {
    return getStore().admin;
  },

  /* ---------- Jobs ---------- */
  listPublicJobs(filters: PublicJobFilters): PaginatedResult<JobWithRelations> {
    const store = getStore();
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.min(50, Math.max(1, filters.pageSize ?? 10));

    let items = store.jobs.filter(isRecordActive).map(hydrateJob);

    if (filters.query?.trim()) {
      const q = filters.query.trim().toLowerCase();
      items = items.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          (j.summary ?? "").toLowerCase().includes(q) ||
          (j.company?.name ?? "").toLowerCase().includes(q)
      );
    }
    if (filters.categorySlug) {
      items = items.filter((j) => j.category.slug === filters.categorySlug);
    }
    if (filters.companySlug) {
      items = items.filter((j) => j.company?.slug === filters.companySlug);
    }
    if (filters.location?.trim()) {
      const loc = filters.location.trim().toLowerCase();
      items = items.filter((j) => j.location.toLowerCase().includes(loc));
    }
    if (filters.employmentType) {
      items = items.filter((j) => j.employmentType === filters.employmentType);
    }
    if (filters.workMode) {
      items = items.filter((j) => j.workMode === filters.workMode);
    }
    if (filters.featured) {
      items = items.filter((j) => j.isFeatured);
    }

    items.sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return (b.publishedAt?.getTime() ?? b.createdAt.getTime()) -
        (a.publishedAt?.getTime() ?? a.createdAt.getTime());
    });

    const total = items.length;
    const paged = items.slice((page - 1) * pageSize, page * pageSize);
    return {
      items: paged,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  listLocations(): string[] {
    const locs = new Set(getStore().jobs.filter(isRecordActive).map((j) => j.location));
    return Array.from(locs).sort();
  },

  getPublicJobBySlug(slug: string): JobWithRelations | null {
    const job = getStore().jobs.find((j) => j.slug === slug);
    if (!job || !isRecordActive(job)) return null;
    return hydrateJob(job);
  },

  getRelatedJobs(jobId: string, categoryId: string, take = 3): JobWithRelations[] {
    const active = getStore().jobs.filter((j) => isRecordActive(j) && j.id !== jobId);
    const sameCategory = active.filter((j) => j.categoryId === categoryId);
    const fallback = active.filter((j) => j.categoryId !== categoryId);
    return [...sameCategory, ...fallback].slice(0, take).map(hydrateJob);
  },

  incrementView(id: string) {
    const job = getStore().jobs.find((j) => j.id === id);
    if (job) job.viewCount += 1;
  },

  listAdminJobs(filters: AdminJobFilters): PaginatedResult<JobWithRelations> {
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? 15));
    let items = getStore().jobs.map(hydrateJob);

    if (filters.query?.trim()) {
      const q = filters.query.trim().toLowerCase();
      items = items.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          (j.company?.name ?? "").toLowerCase().includes(q)
      );
    }
    if (filters.status) {
      items = items.filter((j) => j.status === filters.status);
    }
    if (filters.categoryId) {
      items = items.filter((j) => j.categoryId === filters.categoryId);
    }

    items.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    const total = items.length;
    return {
      items: items.slice((page - 1) * pageSize, page * pageSize),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  getJobById(id: string): JobWithRelations | null {
    const job = getStore().jobs.find((j) => j.id === id);
    return job ? hydrateJob(job) : null;
  },

  getDashboardMetrics(): DashboardMetrics {
    const store = getStore();
    const now = Date.now();
    return {
      totalJobs: store.jobs.length,
      publishedJobs: store.jobs.filter(isRecordActive).length,
      draftJobs: store.jobs.filter((j) => j.status === "DRAFT").length,
      expiredJobs: store.jobs.filter(
        (j) =>
          j.status === "EXPIRED" ||
          (j.status === "PUBLISHED" && j.expiresAt && j.expiresAt.getTime() <= now)
      ).length,
      archivedJobs: store.jobs.filter((j) => j.status === "ARCHIVED").length,
      featuredJobs: store.jobs.filter((j) => isRecordActive(j) && j.isFeatured).length,
      totalCategories: store.categories.length,
      totalCompanies: store.companies.length,
      totalViews: store.jobs.reduce((sum, j) => sum + j.viewCount, 0),
    };
  },

  createJob(input: JobFormInput, adminId: string): JobWithRelations {
    const store = getStore();
    const now = new Date();
    const baseSlug = slugify(input.slug || input.title) || `job-${Date.now()}`;
    let slug = baseSlug;
    let i = 1;
    while (store.jobs.some((j) => j.slug === slug)) slug = `${baseSlug}-${++i}`;

    const record: MockJobRecord = {
      id: crypto.randomUUID(),
      categoryId: input.categoryId,
      companyId: input.companyId || null,
      adminId,
      title: input.title,
      slug,
      summary: input.summary || null,
      description: input.description,
      requirements: input.requirements || null,
      location: input.location,
      employmentType: input.employmentType,
      workMode: input.workMode,
      salary: input.salary || null,
      applicationUrl: input.applicationUrl || null,
      contactEmail: input.contactEmail || null,
      contactPhone: input.contactPhone || null,
      status: input.status,
      isFeatured: input.isFeatured,
      seoTitle: input.seoTitle || null,
      seoDescription: input.seoDescription || null,
      viewCount: 0,
      publishedAt: input.status === "PUBLISHED" ? now : null,
      expiresAt: parseExpiry(input.expiresAt),
      createdAt: now,
      updatedAt: now,
      tagSlugs: ensureTagSlugs(input.tagsInput),
    };
    store.jobs.unshift(record);
    return hydrateJob(record);
  },

  updateJob(id: string, input: JobFormInput): JobWithRelations {
    const store = getStore();
    const job = store.jobs.find((j) => j.id === id);
    if (!job) throw new Error("Job not found.");
    Object.assign(job, {
      title: input.title,
      slug: slugify(input.slug || input.title) || job.slug,
      summary: input.summary || null,
      description: input.description,
      requirements: input.requirements || null,
      categoryId: input.categoryId,
      companyId: input.companyId || null,
      location: input.location,
      employmentType: input.employmentType,
      workMode: input.workMode,
      salary: input.salary || null,
      applicationUrl: input.applicationUrl || null,
      contactEmail: input.contactEmail || null,
      contactPhone: input.contactPhone || null,
      status: input.status,
      isFeatured: input.isFeatured,
      seoTitle: input.seoTitle || null,
      seoDescription: input.seoDescription || null,
      publishedAt: input.status === "PUBLISHED" ? job.publishedAt ?? new Date() : job.publishedAt,
      expiresAt: parseExpiry(input.expiresAt),
      updatedAt: new Date(),
      tagSlugs: ensureTagSlugs(input.tagsInput),
    });
    return hydrateJob(job);
  },

  updateJobStatus(id: string, status: JobStatus) {
    const job = getStore().jobs.find((j) => j.id === id);
    if (!job) throw new Error("Job not found.");
    job.status = status;
    if (status === "PUBLISHED" && !job.publishedAt) job.publishedAt = new Date();
    job.updatedAt = new Date();
  },

  toggleJobFeatured(id: string) {
    const job = getStore().jobs.find((j) => j.id === id);
    if (!job) throw new Error("Job not found.");
    job.isFeatured = !job.isFeatured;
    job.updatedAt = new Date();
  },

  deleteJob(id: string) {
    const store = getStore();
    store.jobs = store.jobs.filter((j) => j.id !== id);
  },

  /* ---------- Categories ---------- */
  listCategories(activeOnly = false) {
    const store = getStore();
    return [...store.categories]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => ({
        ...c,
        _count: {
          jobs: store.jobs.filter(
            (j) => j.categoryId === c.id && (!activeOnly || isRecordActive(j))
          ).length,
        },
      }));
  },

  getCategoryBySlug(slug: string) {
    return getStore().categories.find((c) => c.slug === slug) ?? null;
  },

  createCategory(input: CategoryFormInput) {
    const store = getStore();
    const now = new Date();
    const slug = slugify(input.slug || input.name) || `category-${Date.now()}`;
    const cat: MockCategory = {
      id: crypto.randomUUID(),
      name: input.name,
      slug,
      description: input.description || null,
      createdAt: now,
      updatedAt: now,
    };
    store.categories.push(cat);
    return cat;
  },

  updateCategory(id: string, input: CategoryFormInput) {
    const cat = getStore().categories.find((c) => c.id === id);
    if (!cat) throw new Error("Category not found.");
    cat.name = input.name;
    cat.slug = slugify(input.slug || input.name) || cat.slug;
    cat.description = input.description || null;
    cat.updatedAt = new Date();
    return cat;
  },

  deleteCategory(id: string) {
    const store = getStore();
    if (store.jobs.some((j) => j.categoryId === id)) {
      throw new Error("Cannot delete this category while jobs are assigned to it.");
    }
    store.categories = store.categories.filter((c) => c.id !== id);
  },

  /* ---------- Companies ---------- */
  listCompanies(activeOnly = false) {
    const store = getStore();
    return [...store.companies]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => ({
        ...c,
        _count: {
          jobs: store.jobs.filter(
            (j) => j.companyId === c.id && (!activeOnly || isRecordActive(j))
          ).length,
        },
      }));
  },

  getCompanyBySlug(slug: string) {
    return getStore().companies.find((c) => c.slug === slug) ?? null;
  },

  createCompany(input: CompanyFormInput) {
    const store = getStore();
    const now = new Date();
    const slug = slugify(input.slug || input.name) || `company-${Date.now()}`;
    const comp: MockCompany = {
      id: crypto.randomUUID(),
      name: input.name,
      slug,
      logo: input.logo || null,
      website: input.website || null,
      location: input.location || null,
      description: input.description || null,
      createdAt: now,
      updatedAt: now,
    };
    store.companies.push(comp);
    return comp;
  },

  updateCompany(id: string, input: CompanyFormInput) {
    const comp = getStore().companies.find((c) => c.id === id);
    if (!comp) throw new Error("Company not found.");
    comp.name = input.name;
    comp.slug = slugify(input.slug || input.name) || comp.slug;
    comp.logo = input.logo || null;
    comp.website = input.website || null;
    comp.location = input.location || null;
    comp.description = input.description || null;
    comp.updatedAt = new Date();
    return comp;
  },

  deleteCompany(id: string) {
    const store = getStore();
    store.jobs.forEach((j) => {
      if (j.companyId === id) j.companyId = null;
    });
    store.companies = store.companies.filter((c) => c.id !== id);
  },

  /* ---------- Settings ---------- */
  getSettings(): SiteSettingsMap {
    return { ...getStore().settings };
  },

  saveSettings(data: SiteSettingsMap) {
    getStore().settings = { ...data };
    return data;
  },

  getSitemapJobs(): Array<{ slug: string; updatedAt: Date }> {
    return getStore()
      .jobs.filter(isRecordActive)
      .map((j) => ({ slug: j.slug, updatedAt: j.updatedAt }));
  },
};
