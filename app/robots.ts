import type { MetadataRoute } from "next";
import { url } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /manage and /admin are not listed: they carry a noindex tag, and Google must be able to read it.
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/"] },
    sitemap: url("/sitemap.xml"),
  };
}
