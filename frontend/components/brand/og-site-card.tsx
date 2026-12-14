import { OgFrame } from "@/components/brand/og-frame";
import { BRAND_TAGLINE, OG_LAYOUT, type OgColors } from "@/lib/brand/constants";
import { SITE_DESCRIPTION } from "@/lib/site/constants";

export function OgSiteCard({ colors }: { colors: OgColors }) {
    return (
        <OgFrame colors={colors}>
            <span style={{ maxWidth: OG_LAYOUT.headlineMax, fontSize: OG_LAYOUT.headline, fontWeight: 600, letterSpacing: "-0.015em", lineHeight: 1.1 }}>
                {BRAND_TAGLINE}
            </span>
            <span style={{ fontSize: OG_LAYOUT.label, color: colors.secondary, lineHeight: 1.4 }}>
                {SITE_DESCRIPTION}
            </span>
        </OgFrame>
    );
}
