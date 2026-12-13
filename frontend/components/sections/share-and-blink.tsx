"use client";

import { QrShare } from "@/components/features/qr-share";
import type { ShareLinksResponseDto } from "@/lib/contract/schemas";

export function ShareAndBlink({ links }: { links: ShareLinksResponseDto }) {
    return <QrShare value={links.solanaPayUrl} />;
}
