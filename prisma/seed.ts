import { PrismaClient, AdminRole, EmploymentType, JobStatus, WorkMode } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function main() {
  console.log("Seeding database...");

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@jobdispatch.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
  const adminName = process.env.SEED_ADMIN_NAME ?? "Site Administrator";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      role: AdminRole.ADMIN,
    },
  });

  // Seed categories
  const categoryData = [
    {
      name: "Software Engineering",
      slug: "software-engineering",
      description: "Full-stack, backend, frontend, mobile, and systems engineering roles.",
    },
    {
      name: "Product & Design",
      slug: "product-design",
      description: "Product management, UI/UX design, research, and design systems.",
    },
    {
      name: "Data & Analytics",
      slug: "data-analytics",
      description: "Data science, BI, analytics engineering, and machine learning roles.",
    },
    {
      name: "Marketing & Media",
      slug: "marketing-media",
      description: "Content strategy, editorial, SEO, growth, and brand marketing.",
    },
    {
      name: "Operations & Finance",
      slug: "operations-finance",
      description: "Business operations, accounting, legal, and people operations.",
    },
    {
      name: "Cloud & DevOps",
      slug: "cloud-devops",
      description: "Site reliability, cloud infrastructure, platform engineering, and security.",
    },
  ];

  const categories = new Map<string, string>();
  for (const cat of categoryData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { description: cat.description },
      create: cat,
    });
    categories.set(cat.slug, record.id);
  }

  // Seed companies
  const companyData = [
    {
      name: "Northstar Digital",
      slug: "northstar-digital",
      website: "https://northstardigital.example.com",
      location: "Colombo, Sri Lanka",
      description:
        "Northstar Digital builds modern editorial publishing platforms and cloud-native web software for global media brands.",
    },
    {
      name: "Harborline Logistics",
      slug: "harborline-logistics",
      website: "https://harborline.example.com",
      location: "Galle, Sri Lanka",
      description:
        "Maritime supply chain and freight intelligence platform serving ports across Asia-Pacific.",
    },
    {
      name: "Veridian Health Labs",
      slug: "veridian-health",
      website: "https://veridianhealth.example.com",
      location: "Kandy, Sri Lanka",
      description:
        "Clinical data infrastructure helping hospitals streamline diagnostics and patient communication.",
    },
    {
      name: "CivicGrid Energy",
      slug: "civicgrid-energy",
      website: "https://civicgrid.example.com",
      location: "Remote",
      description:
        "Distributed renewable energy analytics for municipalities and commercial microgrids.",
    },
  ];

  const companies = new Map<string, string>();
  for (const comp of companyData) {
    const record = await prisma.company.upsert({
      where: { slug: comp.slug },
      update: {},
      create: comp,
    });
    companies.set(comp.slug, record.id);
  }

  // Seed tags
  const tagNames = [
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
  ];
  const tags = new Map<string, string>();
  for (const name of tagNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const record = await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    tags.set(slug, record.id);
  }

  // Seed sample jobs (published, featured, draft, and expired to demonstrate all workflows)
  const sampleJobs = [
    {
      title: "Senior Full-Stack Engineer (Next.js & PostgreSQL)",
      slug: "senior-full-stack-engineer-northstar",
      categorySlug: "software-engineering",
      companySlug: "northstar-digital",
      summary: "Lead architecture for high-traffic editorial publishing products using Next.js App Router, Prisma, and PostgreSQL.",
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
      employmentType: EmploymentType.FULL_TIME,
      workMode: WorkMode.HYBRID,
      salary: "LKR 450,000 – 650,000 / month",
      applicationUrl: "https://northstardigital.example.com/careers/senior-fullstack",
      contactEmail: "careers@northstardigital.example.com",
      status: JobStatus.PUBLISHED,
      isFeatured: true,
      publishedAt: daysFromNow(-2),
      expiresAt: daysFromNow(28),
      viewCount: 342,
      tagSlugs: ["typescript", "next-js", "postgresql", "senior"],
    },
    {
      title: "Product Designer — Design Systems",
      slug: "product-designer-design-systems-veridian",
      categorySlug: "product-design",
      companySlug: "veridian-health",
      summary: "Shape our accessible component library and clinical dashboard experience across web platforms.",
      description: `Veridian Health Labs is hiring a Product Designer focused on design systems and interaction clarity. Our interfaces support busy clinicians who rely on readable, low-friction tools every day.

You will partner with frontend engineers to maintain tokens, WCAG AA+ contrast standards, and reusable Figma-to-code component specs.`,
      requirements: `- 3+ years designing complex web applications and component libraries.
- Deep fluency in Figma variables, typography hierarchy, and accessibility audits.
- Working understanding of HTML, CSS, and Tailwind design tokens.
- Portfolio showcasing clear information architecture and responsive layouts.`,
      location: "Kandy, Sri Lanka",
      employmentType: EmploymentType.FULL_TIME,
      workMode: WorkMode.REMOTE,
      salary: "LKR 300,000 – 450,000 / month",
      applicationUrl: "https://veridianhealth.example.com/jobs/design-systems",
      contactEmail: "talent@veridianhealth.example.com",
      status: JobStatus.PUBLISHED,
      isFeatured: true,
      publishedAt: daysFromNow(-4),
      expiresAt: daysFromNow(24),
      viewCount: 218,
      tagSlugs: ["design-systems", "remote-friendly"],
    },
    {
      title: "Platform & DevOps Engineer",
      slug: "platform-devops-engineer-harborline",
      categorySlug: "cloud-devops",
      companySlug: "harborline-logistics",
      summary: "Own containerized deployments, observability, and PostgreSQL reliability for APAC maritime systems.",
      description: `Harborline Logistics processes real-time vessel schedules and freight manifests across 18 regional ports. We need a pragmatic Platform Engineer to keep our Docker-based services, reverse proxies, and databases fast and resilient.

You will automate deployments, strengthen backup/restore drills, and work closely with backend developers on performance bottlenecks.`,
      requirements: `- 3+ years operating Linux servers, Docker, Nginx, and managed PostgreSQL.
- Hands-on experience with GitHub Actions CI/CD and TLS certificate automation.
- Comfort with monitoring, log aggregation, and incident response.
- Strong understanding of cloud networking, DNS, and Cloudflare edge caching.`,
      location: "Colombo, Sri Lanka",
      employmentType: EmploymentType.FULL_TIME,
      workMode: WorkMode.HYBRID,
      salary: "LKR 400,000 – 580,000 / month",
      applicationUrl: "https://harborline.example.com/careers/platform-engineer",
      status: JobStatus.PUBLISHED,
      isFeatured: true,
      publishedAt: daysFromNow(-1),
      expiresAt: daysFromNow(30),
      viewCount: 164,
      tagSlugs: ["docker", "postgresql", "senior"],
    },
    {
      title: "Analytics Engineer",
      slug: "analytics-engineer-civicgrid",
      categorySlug: "data-analytics",
      companySlug: "civicgrid-energy",
      summary: "Build clean SQL data marts and forecasting pipelines for municipal renewable energy grids.",
      description: `CivicGrid Energy empowers city planners to balance solar, wind, and battery storage. As an Analytics Engineer, you will transform raw telemetry feeds into trustworthy reporting datasets that inform real infrastructure decisions.`,
      requirements: `- Strong SQL modeling skills and experience with PostgreSQL or warehouse engines.
- Proficiency in Python or TypeScript for ETL orchestration and data quality checks.
- Experience translating stakeholder questions into clear KPIs and dashboards.`,
      location: "Remote",
      employmentType: EmploymentType.FULL_TIME,
      workMode: WorkMode.REMOTE,
      salary: "LKR 320,000 – 480,000 / month",
      applicationUrl: "https://civicgrid.example.com/careers/analytics-engineer",
      contactEmail: "jobs@civicgrid.example.com",
      status: JobStatus.PUBLISHED,
      isFeatured: false,
      publishedAt: daysFromNow(-5),
      expiresAt: daysFromNow(20),
      viewCount: 95,
      tagSlugs: ["analytics", "postgresql", "remote-friendly"],
    },
    {
      title: "Technical Content & SEO Strategist",
      slug: "technical-content-seo-strategist-northstar",
      categorySlug: "marketing-media",
      companySlug: "northstar-digital",
      summary: "Lead editorial SEO, structured data standards, and content growth across our publishing network.",
      description: `We are seeking a sharp Technical Content & SEO Strategist who understands both journalism and modern search mechanics. You will partner with editors to craft high-authority guides, improve internal linking, and validate structured data markup.`,
      requirements: `- 2+ years in editorial SEO, content marketing, or digital publishing.
- Practical familiarity with Schema.org structured data, XML sitemaps, and Search Console.
- Clear, crisp writing and editing abilities.`,
      location: "Colombo, Sri Lanka",
      employmentType: EmploymentType.PART_TIME,
      workMode: WorkMode.REMOTE,
      salary: "LKR 150,000 – 220,000 / month",
      contactEmail: "editorial@northstardigital.example.com",
      contactPhone: "+94 11 555 0148",
      status: JobStatus.PUBLISHED,
      isFeatured: false,
      publishedAt: daysFromNow(-3),
      expiresAt: daysFromNow(18),
      viewCount: 77,
      tagSlugs: ["seo", "remote-friendly"],
    },
    {
      title: "Junior Operations Coordinator",
      slug: "junior-operations-coordinator-harborline",
      categorySlug: "operations-finance",
      companySlug: "harborline-logistics",
      summary: "Support daily dispatch documentation, vendor onboarding, and cross-office scheduling.",
      description: `Great opportunity for an organized early-career professional interested in global logistics and operations. You will coordinate documentation between freight teams, verify supplier records, and maintain weekly status reports.`,
      requirements: `- Bachelor's degree in business, supply chain, or related field (or equivalent experience).
- Strong spreadsheet skills and attention to detail.
- Clear written and verbal communication in English.`,
      location: "Galle, Sri Lanka",
      employmentType: EmploymentType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      salary: "LKR 65,000 – 95,000 / month",
      contactEmail: "ops-hiring@harborline.example.com",
      status: JobStatus.PUBLISHED,
      isFeatured: false,
      publishedAt: daysFromNow(-6),
      expiresAt: daysFromNow(15),
      viewCount: 61,
      tagSlugs: ["entry-level"],
    },
    {
      title: "Staff Security Engineer (Draft Announcement)",
      slug: "staff-security-engineer-draft",
      categorySlug: "cloud-devops",
      companySlug: "veridian-health",
      summary: "Draft vacancy awaiting final compensation approval before publishing.",
      description: `Internal draft: Lead application security reviews, threat modeling, and compliance automation across Veridian Health Labs.`,
      requirements: `- 7+ years in application or infrastructure security.`,
      location: "Kandy, Sri Lanka",
      employmentType: EmploymentType.FULL_TIME,
      workMode: WorkMode.REMOTE,
      status: JobStatus.DRAFT,
      isFeatured: false,
      viewCount: 0,
      tagSlugs: ["senior", "remote-friendly"],
    },
    {
      title: "Frontend Accessibility Contractor (Closed)",
      slug: "frontend-accessibility-contractor-expired",
      categorySlug: "software-engineering",
      companySlug: "civicgrid-energy",
      summary: "Completed contract role retained in the CMS to demonstrate automatic expiry filtering.",
      description: `Historical listing: Conducted WCAG 2.2 AA audit across public energy dashboards.`,
      requirements: `- Experience with ARIA, keyboard navigation, and screen reader testing.`,
      location: "Remote",
      employmentType: EmploymentType.CONTRACT,
      workMode: WorkMode.REMOTE,
      salary: "LKR 4,500 / hour",
      status: JobStatus.EXPIRED,
      isFeatured: false,
      publishedAt: daysFromNow(-45),
      expiresAt: daysFromNow(-10),
      viewCount: 189,
      tagSlugs: ["typescript", "remote-friendly"],
    },
  ];

  for (const job of sampleJobs) {
    const categoryId = categories.get(job.categorySlug);
    const companyId = companies.get(job.companySlug);
    if (!categoryId) continue;

    const savedJob = await prisma.job.upsert({
      where: { slug: job.slug },
      update: {},
      create: {
        title: job.title,
        slug: job.slug,
        summary: job.summary,
        description: job.description,
        requirements: job.requirements,
        location: job.location,
        employmentType: job.employmentType,
        workMode: job.workMode,
        salary: job.salary,
        applicationUrl: job.applicationUrl,
        contactEmail: job.contactEmail,
        contactPhone: job.contactPhone,
        status: job.status,
        isFeatured: job.isFeatured,
        publishedAt: job.publishedAt,
        expiresAt: job.expiresAt,
        viewCount: job.viewCount,
        categoryId,
        companyId: companyId ?? null,
        adminId: admin.id,
      },
    });

    for (const tagSlug of job.tagSlugs) {
      const tagId = tags.get(tagSlug);
      if (!tagId) continue;
      await prisma.jobTag.upsert({
        where: { jobId_tagId: { jobId: savedJob.id, tagId } },
        update: {},
        create: { jobId: savedJob.id, tagId },
      });
    }
  }

  // Seed default site settings
  const settings = [
    { key: "site_name", value: "JobDispatch" },
    {
      key: "site_tagline",
      value: "Curated career announcements and open roles published daily.",
    },
    {
      key: "site_description",
      value:
        "JobDispatch is an editorial job publishing platform connecting readers with verified vacancies and direct employer application links.",
    },
    { key: "contact_email", value: "hello@jobdispatch.local" },
    {
      key: "announcement_banner",
      value: "New roles are reviewed and published daily by our editorial desk.",
    },
  ];

  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  console.log(`Seed complete. Admin login: ${adminEmail}`);
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
