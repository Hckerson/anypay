import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { ROBOTS_DISALLOW, SITEMAP_PATH } from "@/lib/site/constants";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: { userAgent: "*", allow: "/", disallow: [...ROBOTS_DISALLOW] },
        sitemap: new URL(SITEMAP_PATH, SITE_URL).toString(),
    };
}
