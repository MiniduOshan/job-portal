# Job Posting Website

A modern, SEO-friendly job vacancy publishing platform built with **Next.js, TypeScript, PostgreSQL, and Prisma**.

The platform is designed similarly to a news or blog website, where administrators and editors can publish, manage, and organize job vacancies while visitors can browse, search, filter, and read available job opportunities.

## Overview

The Job Posting Website provides two main interfaces:

- **Public Website:** Allows visitors to discover and browse job vacancies.
- **Admin Dashboard:** Allows authorized administrators and editors to manage job posts, categories, companies, and website content.

The platform focuses on job vacancy publishing rather than recruitment management. Job applications are handled externally through employer-provided application links or contact information.

## Objectives

- Publish and manage job vacancy announcements.
- Provide a user-friendly job discovery experience.
- Allow visitors to search and filter vacancies.
- Support featured job announcements.
- Provide category-based job navigation.
- Manage company information and logos.
- Improve search engine visibility through SEO.
- Provide a centralised content management dashboard.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Backend | Next.js Server Actions / Route Handlers |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | Auth.js |
| Validation | Zod |
| Image Storage | Cloudflare R2 |
| Deployment | Docker |
| Reverse Proxy | Nginx |
| CI/CD | GitHub Actions |

## Main Features

### 1. Public Website

- Modern, responsive homepage.
- Latest published job vacancies.
- Featured job announcements.
- Popular job categories.
- Job search functionality.
- Category-based filtering.
- Location-based filtering.
- Paginated job listings.
- Individual job detail pages.
- Company information.
- External Apply Now links.
- Related job recommendations.
- Social media sharing.
- About Us, Contact Us, and Privacy Policy pages.

### 2. Admin Dashboard

- Secure administrator/editor authentication.
- Dashboard with job statistics.
- Total job count.
- Published job count.
- Expired job count.
- Create new job vacancies.
- Edit existing job posts.
- Delete job posts.
- Save vacancies as drafts.
- Publish job announcements.
- Select featured jobs.
- Manage job expiry dates.
- Archive job announcements.
- Manage job categories.
- Manage company information and logos.
- Manage SEO metadata and URLs.

### 3. Job Management

Each job vacancy supports the following information:

- Job title
- Company
- Job description
- Job category
- Location
- Employment type
- Salary information
- Application URL
- Publication date
- Expiry date
- Featured status
- Publication status

### 4. Job Publishing Status

The platform supports four job statuses:

| Status | Description |
|---|---|
| DRAFT | Saved but not visible publicly. |
| PUBLISHED | Published and visible on the website. |
| EXPIRED | Vacancy whose expiry date has passed. |
| ARCHIVED | Retained for records but removed from active listings. |

Only published and non-expired vacancies appear in active public listings.

## System Architecture

The application follows a **Modular Monolithic Architecture** using a single Next.js application.

The public website and admin dashboard share the same application layer and database.

```mermaid
flowchart TD
    VISITOR[Website Visitors]
    ADMIN[Admin / Editor]

    VISITOR --> WEB[Next.js Website]
    ADMIN --> DASH[Admin Dashboard]

    WEB --> PUBLIC[Public Job Listings]
    WEB --> DETAIL[Job Details]
    WEB --> SEARCH[Search & Categories]

    DASH --> CMS[Content Management]

    CMS --> JOB[Job Management]
    CMS --> CAT[Category Management]
    CMS --> COMPANY[Company Management]
    CMS --> SEO[SEO Management]

    PUBLIC --> API[Application Layer]
    DETAIL --> API
    SEARCH --> API
    JOB --> API

    API --> DB[(PostgreSQL)]
    API --> CACHE[(Redis - Optional)]
    API --> STORAGE[Image / File Storage]
```

## Database Design

The database uses PostgreSQL with Prisma ORM.

### Core Entities

**ADMIN**
- id (UUID)
- email
- passwordHash
- role

**CATEGORY**
- id (UUID)
- name
- slug

**COMPANY**
- id (UUID)
- name
- logo
- website
- description

**JOB**
- id (UUID)
- categoryId (FK)
- companyId (FK)
- adminId (FK)
- title
- slug
- description
- location
- employmentType
- salary
- applicationUrl
- status
- isFeatured
- publishedAt
- expiresAt

### Additional Tables

- `tags` – Job-related keywords.
- `job_tags` – Many-to-many relationship between jobs and tags.
- `site_settings` – Website configuration.
- `media` – Uploaded images and logos.

### Entity Relationship Diagram

```mermaid
erDiagram
    ADMIN ||--o{ JOB : publishes
    CATEGORY ||--o{ JOB : categorizes
    COMPANY ||--o{ JOB : owns

    ADMIN {
        uuid id PK
        string email
        string passwordHash
        string role
    }

    CATEGORY {
        uuid id PK
        string name
        string slug
    }

    COMPANY {
        uuid id PK
        string name
        string logo
        string website
        text description
    }

    JOB {
        uuid id PK
        uuid categoryId FK
        uuid companyId FK
        uuid adminId FK
        string title
        string slug
        text description
        string location
        string employmentType
        string salary
        string applicationUrl
        string status
        boolean isFeatured
        datetime publishedAt
        datetime expiresAt
    }
```

## Project Structure

Recommended initial folder structure:

```text
job-posting-website/
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── public/
│   ├── images/
│   └── logos/
│
├── src/
│   ├── app/
│   │   ├── (website)/
│   │   │   ├── page.tsx
│   │   │   ├── jobs/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx
│   │   │   ├── categories/
│   │   │   │   └── [slug]/
│   │   │   ├── companies/
│   │   │   ├── about/
│   │   │   └── contact/
│   │   │
│   │   ├── admin/
│   │   │   ├── login/
│   │   │   └── dashboard/
│   │   │       ├── page.tsx
│   │   │       ├── jobs/
│   │   │       ├── categories/
│   │   │       ├── companies/
│   │   │       └── settings/
│   │   │
│   │   └── api/
│   │       └── jobs/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── jobs/
│   │   ├── home/
│   │   └── admin/
│   │
│   ├── modules/
│   │   ├── jobs/
│   │   │   ├── job.service.ts
│   │   │   ├── job.repository.ts
│   │   │   ├── job.schema.ts
│   │   │   └── job.types.ts
│   │   ├── categories/
│   │   ├── companies/
│   │   └── auth/
│   │
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   └── utils.ts
│   │
│   └── config/
│
├── .env.example
├── .gitignore
├── ecosystem.config.cjs
├── nginx/
│   └── contabo.nginx.conf
├── package.json
├── tsconfig.json
└── README.md
```

## Job Publishing Workflow

```mermaid
flowchart TD
    A[Admin Login] --> B[Dashboard]
    B --> C[Create Job]
    C --> D[Enter Job Information]
    D --> E{Publish Now?}

    E -->|Yes| F[Publish Job]
    E -->|No| G[Save as Draft]

    F --> H[Public Website]
    G --> B

    H --> I[Visitors Read Job]
    I --> J[Click External Apply Link]
```

## SEO Features

Search engine optimization is an important part of the platform.

- SEO-friendly job URLs using unique slugs.
- Dynamic page titles and descriptions.
- Job-specific metadata.
- Category page metadata.
- Canonical URLs where appropriate.
- Automatic sitemap generation.
- JobPosting structured data.
- Search-engine-friendly rendering.
- Optimized public job pages.

## Non-Functional Requirements

### Performance
- Use server-side rendering or static generation where appropriate.
- Minimize unnecessary client-side JavaScript.
- Optimize images and public page loading.

### Security
- Secure administrator authentication.
- Role-based authorization.
- Secure password hashing.
- Server-side input validation.
- Protect administrative routes.
- Store secrets in environment variables.

### Usability
- Responsive desktop, tablet, and mobile interfaces.
- Clear navigation.
- Readable job descriptions.
- Clear form validation messages.

### Maintainability
- Modular application structure.
- Separate UI, business logic, validation, and data access.
- Reusable components and services.

### Scalability
- Support future caching improvements.
- Allow infrastructure upgrades as traffic grows.
- Introduce Redis only when justified by actual caching requirements.

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/MiniduOshan/job-portal.git
```

```bash
cd job-portal
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` in the project root and update the values:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/job_posting_db"
DIRECT_URL="postgresql://username:password@localhost:5432/job_posting_db"

AUTH_SECRET="your-secret-key"

NEXT_PUBLIC_APP_URL="http://localhost:3000"
USE_MOCK_DATA="false"
STORAGE_DRIVER="local" # or "s3" (Neon S3 / AWS S3-compatible) or "r2" (Cloudflare R2)
```

For Neon PostgreSQL, set `DATABASE_URL` to the **pooled** connection string and `DIRECT_URL` to the **unpooled/direct** connection string. See `.env.example` for optional `s3` and `r2` object storage variables.

### 4. Configure Prisma

```bash
npx prisma generate
```

Run database migrations and seed sample LKR data:

```bash
npx prisma migrate deploy
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Open the following URL:

```text
http://localhost:3000
```

## Development Roadmap

The project will be developed in the following phases.

| Phase | Development Task | Status |
|---|---|---|
| 01 | Next.js project setup and UI | Completed |
| 02 | PostgreSQL and Prisma database | Completed |
| 03 | Admin authentication | Completed |
| 04 | Admin dashboard | Completed |
| 05 | Job CRUD operations | Completed |
| 06 | Categories and companies | Completed |
| 07 | Public job listing and details | Completed |
| 08 | Search and filters | Completed |
| 09 | SEO and sitemap | Completed |
| 10 | Deployment | In Progress (CI/CD & Contabo guide ready — see `docs/CONTABO_DEPLOY.md`) |

## Deployment Architecture

The initial deployment is designed for a VPS or cloud virtual machine.

```mermaid
flowchart TD
    USERS[Visitors / Admin]
    CF[Cloudflare DNS / CDN]
    NGINX[Nginx Reverse Proxy]
    APP[Next.js Docker Container]

    DB[(PostgreSQL)]
    R2[Cloudflare R2 / S3]
    REDIS[(Redis - Optional)]

    USERS --> CF
    CF --> NGINX
    NGINX --> APP

    APP --> DB
    APP --> R2
    APP --> REDIS
```

### Deployment Components

- Next.js application running in Docker.
- PostgreSQL database.
- Nginx reverse proxy.
- SSL certificate.
- Cloudflare DNS and CDN.
- Cloudflare R2 or AWS S3 for file storage.
- GitHub Actions for CI/CD.

## Future Enhancements

The following features are outside the initial release and may be considered in future versions.

- **AI Job Matching:** Recommend jobs based on candidate skills, experience, and profile.
- **CV Analyser:** Extract skills and experience from uploaded resumes.
- **Job Alerts:** Notify subscribers about matching job opportunities.
- **Recruitment Analytics:** Track job views, visitor engagement, and publishing performance.

These enhancements may require additional candidate-related functionality and an expansion of the original project scope.

## Scope Exclusions

The initial version will not include:

- Candidate registration.
- Candidate dashboards.
- Employer self-service dashboards.
- Employer accounts.
- Online application submission.
- Resume collection.
- Applicant tracking.
- Applicant shortlisting.
- Interview scheduling.
- Recruitment pipeline management.

All job applications will be handled through external application links or employer-provided contact information.

## Acceptance Criteria

- [x] Administrators and editors can securely log in.
- [x] Authorised users can create job vacancies.
- [x] Job vacancies can be saved as drafts.
- [x] Draft vacancies remain hidden from the public.
- [x] Published vacancies appear on the public website.
- [x] Visitors can search jobs by title.
- [x] Visitors can filter jobs by category and location.
- [x] Visitors can view complete job information.
- [x] External Apply Now links work correctly.
- [x] Expired and archived jobs are excluded from active listings.
- [x] Administrators can manage categories.
- [x] Administrators can manage company information.
- [x] Public job pages provide appropriate SEO metadata.
- [x] Eligible job URLs are included in the sitemap.

## License

This project is currently under development.

A license will be specified when the project is ready for public release.

---

**Developed using Next.js, TypeScript, PostgreSQL, and Prisma.**
