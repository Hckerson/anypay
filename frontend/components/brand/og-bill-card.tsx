import { OgFrame } from "@/components/brand/og-frame";
import { OgPill } from "@/components/brand/og-pill";
import { OG_LAYOUT, OG_MONO, type OgColors } from "@/lib/brand/constants";
import { BILL_COPY } from "@/lib/bill/constants";

type OgBillCardProps = {
    colors: OgColors;
    amount: string;
    network: string;
    status: string | null;
    paysTo: string;
};

export function OgBillCard({ colors, amount, network, status, paysTo }: OgBillCardProps) {
    return (
        <OgFrame colors={colors} aside={<OgPill label={network} ink={colors.secondary} fill={colors.muted} />}>
            <span style={{ fontSize: OG_LAYOUT.label, fontWeight: 500, color: colors.secondary }}>
                {BILL_COPY.amountDue}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: OG_LAYOUT.gap }}>
                <span style={{ fontSize: OG_LAYOUT.amount, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1 }}>
                    {amount}
                </span>
                {status ? <OgPill label={status} ink={colors.secondary} fill={colors.muted} /> : null}
            </div>
            <div
                style={{
                    display: "flex",
                    gap: OG_LAYOUT.gap / 2,
                    paddingTop: OG_LAYOUT.gap,
                    borderTop: `${OG_LAYOUT.rule}px solid ${colors.border}`,
                    fontSize: OG_LAYOUT.label,
                    color: colors.secondary,
                }}
            >
                <span>{BILL_COPY.paysTo}</span>
                <span style={{ fontFamily: OG_MONO, fontWeight: 500, color: colors.text }}>{paysTo}</span>
            </div>
        </OgFrame>
    );
}
