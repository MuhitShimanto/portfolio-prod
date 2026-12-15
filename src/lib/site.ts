const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://muhitshimanto.vercel.app");

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");
export const SITE_HOST = new URL(SITE_URL).host;

export const SITE_NAME = "Muhit Shimanto";
export const SITE_LEGAL_NAME = "Md Muhitul Islam Shimanto";
export const SITE_ALTERNATE_NAMES = [
  "Md Muhitul Islam Shimanto",
  "Md. Muhitul Islam Shimanto",
  "Muhitul Islam Shimanto",
  "Muhit Shimanto",
  "Muhit",
] as const;
export const SITE_DEFAULT_TITLE =
  "Muhit Shimanto — Full-Stack Software Engineer";
export const SITE_DESCRIPTION =
  "Muhit Shimanto (Md Muhitul Islam Shimanto) — Full-Stack Software Engineer in Bangladesh building fast Next.js, TypeScript, Node.js, PostgreSQL, and AI-powered web applications.";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
