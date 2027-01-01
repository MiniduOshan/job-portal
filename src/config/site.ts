export const staticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";
export const jobsFormAction = staticExport
  ? `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/jobs/`
  : "/jobs";

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "JobDispatch",
  url: (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  tagline: "Curated career announcements and open roles published daily.",
  description:
    "Browse verified job vacancies across software, design, data, media, and operations. Direct external application links with zero account required.",
  defaultPageSize: 10,
  adminPageSize: 15,
};
