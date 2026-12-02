const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://muhit.dev");

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export const SITE_NAME = "Muhit Shimanto";
export const SITE_DEFAULT_TITLE =
  "Muhit Shimanto — Full-Stack Software Engineer";
export const SITE_DESCRIPTION =
  "Muhit Shimanto — Full-Stack Software Engineer in Bangladesh building fast Next.js, TypeScript, Node.js, PostgreSQL, and AI-powered web applications.";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
