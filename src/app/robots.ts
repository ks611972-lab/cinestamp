import type { MetadataRoute } from "next";
import { BRAND } from "@/config/brand";

export default function robots(): MetadataRoute.Robots {
  const base = BRAND.domain.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/collections", "/create", "/privacy", "/terms", "/refund", "/contact"],
        disallow: ["/admin", "/api/", "/checkout", "/preview", "/success"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
