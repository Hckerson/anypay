import type { ReactNode } from "react";
import { MarkTile } from "@/components/brand/mark-tile";
import { OG_LAYOUT, OG_SANS, type OgColors } from "@/lib/brand/constants";
import { SITE_NAME } from "@/lib/site/constants";

type OgFrameProps = { colors: OgColors; aside?: ReactNode; children: ReactNode };

export function OgFrame({ colors, aside, children }: OgFrameProps) {
    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: OG_LAYOUT.padding,
                background: colors.background,
                color: colors.text,
                fontFamily: OG_SANS,
            }}
        >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: OG_LAYOUT.gap }}>
                    <MarkTile size={OG_LAYOUT.tile} variant="full" fill={colors.accent} ink={colors.inverse} />
                    <span style={{ fontSize: OG_LAYOUT.wordmark, fontWeight: 600, letterSpacing: "-0.015em" }}>
                        {SITE_NAME}
                    </span>
                </div>
                {aside}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: OG_LAYOUT.gap }}>
                {children}
            </div>
        </div>
    );
}
