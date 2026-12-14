import { ImageResponse } from "next/og";
import { OgSiteCard } from "@/components/brand/og-site-card";
import { OG_CONTENT_TYPE, OG_SITE_ALT, OG_SIZE } from "@/lib/brand/constants";
import { ogFonts } from "@/lib/brand/og-fonts";
import { ogColors } from "@/lib/brand/token-colors";

export const alt = OG_SITE_ALT;

export const size = OG_SIZE;

export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
    return new ImageResponse(<OgSiteCard colors={ogColors()} />, { ...OG_SIZE, fonts: ogFonts() });
}
