import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/guide", "/register"],
      // Student-only areas redirect to login anyway; keep crawlers out of them.
      disallow: ["/admin", "/profile", "/submit", "/seniors", "/companies", "/drives", "/auth", "/test-db"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
