import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { INDEXED_ROUTES } from "@/lib/site/constants";

export default function sitemap(): MetadataRoute.Sitemap {
    return INDEXED_ROUTES.map((route) => ({ url: new URL(route, SITE_URL).toString() }));
}
