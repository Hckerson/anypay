"use client";

import { KarauiNumberTicker } from "@/components/ui/karaui-number-ticker";
import { MOTION_DURATION } from "@/lib/constants";
import { formatUsdc } from "@/lib/money";

const DUE_STAGGER = 0.02;

const formatDue = (minor: number) => formatUsdc(String(minor));

export function ReceiptDue({ minor }: { minor: string }) {
    return <KarauiNumberTicker value={Number(minor)} format={formatDue} startOnView={false} duration={MOTION_DURATION.slower} stagger={DUE_STAGGER} />;
}
