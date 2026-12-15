"use client";

import { KarauiNumberTicker } from "@/components/ui/karaui-number-ticker";
import { MOTION_DURATION, USDC_SYMBOL } from "@/lib/constants";
import { usdcNumberOf } from "@/lib/money";

const DUE_STAGGER = 0.02;

const NBSP = "\u00A0";

const formatDue = (minor: number) => usdcNumberOf(String(minor));

export function ReceiptDue({ minor }: { minor: string }) {
    return <KarauiNumberTicker value={Number(minor)} format={formatDue} suffix={`${NBSP}${USDC_SYMBOL}`} startOnView={false} duration={MOTION_DURATION.slower} stagger={DUE_STAGGER} />;
}
