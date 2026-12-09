import { APP_NAME } from "./brand";

/**
 * Canonical origin of the deployed site. Set NEXT_PUBLIC_SITE_URL in Vercel
 * (e.g. https://thetelescope.app) so canonical URLs, Open Graph URLs, robots.txt
 * and sitemap.xml all point at your real domain.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const raw = explicit || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return raw.replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl();

export const SITE_TITLE = `${APP_NAME}: AICE Global Perspectives Study Game & Past Paper Practice`;

export const SITE_DESCRIPTION =
  "The Telescope is a free AICE Global Perspectives (9239) study app. Practise Cambridge past papers as a space game: identify evidence, evaluate arguments and write exam-ready answers with mark-scheme feedback.";

export const SITE_KEYWORDS = [
  "AICE Global Perspectives",
  "AICE Global",
  "AICE Global Perspectives 9239",
  "AICE Global Perspectives past papers",
  "AICE Global Perspectives study",
  "study for AICE Global Perspectives",
  "AICE Global Perspectives practice",
  "AICE Global Perspectives exam",
  "AICE Global Perspectives Paper 1",
  "AICE Global Perspectives mark scheme",
  "Cambridge Global Perspectives 9239",
  "Cambridge AICE study app",
  "Global Perspectives source analysis",
  "Global Perspectives exam practice",
  "The Telescope",
  "The Telescope app",
  "The Telescope AICE",
];

export const OG_IMAGE = {
  url: "/art/observatory-sky-v3.png",
  width: 1672,
  height: 941,
  alt: "The Telescope: a pixel-art space observatory for studying AICE Global Perspectives",
};

/** Absolute URL for a site path. */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
