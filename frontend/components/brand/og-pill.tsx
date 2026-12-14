import { OG_LAYOUT } from "@/lib/brand/constants";

type OgPillProps = { label: string; ink: string; fill: string };

export function OgPill({ label, ink, fill }: OgPillProps) {
    return (
        <span
            style={{
                display: "flex",
                color: ink,
                background: fill,
                borderRadius: OG_LAYOUT.radius,
                padding: `${OG_LAYOUT.pillPadY}px ${OG_LAYOUT.pillPadX}px`,
                fontSize: OG_LAYOUT.label,
                fontWeight: 500,
            }}
        >
            {label}
        </span>
    );
}
