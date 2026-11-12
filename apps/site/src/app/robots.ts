import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

// robots.txt (SITE-04): everything is public except the API paths the site's nginx forwards to FieldOps Web.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
