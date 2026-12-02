/**
 * Public base URL, used for canonical links, the sitemap and social previews.
 * Set NEXT_PUBLIC_SITE_URL in Vercel once you have a custom domain; until then
 * Vercel's own production URL is used automatically.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "PlacementTrack";

export const SITE_DESCRIPTION =
  "Campus placement prep for SJEC students. Read past recruitment drives and interview experiences shared by seniors, learn how placements work, and connect with seniors who've offered to help.";
