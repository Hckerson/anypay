import { QRCodeSVG } from "qrcode.react";
import { Mark } from "@/components/brand/mark";
import { HANDOFF_COPY } from "@/lib/pay/checkout-copy";
import { HANDOFF_BRACKET, HANDOFF_BRACKETS, HANDOFF_LOGO, HANDOFF_QR, HANDOFF_SCAN } from "@/lib/ui/wallet-handoff";
import { cn } from "@/lib/utils/cn";

const QR_LEVEL = "Q";
const QR_TRANSPARENT = "transparent";
const QR_INK = "currentColor";

export function WalletHandoffQr({ url, fresh }: { url: string; fresh: boolean }) {
    return (
        <div className={HANDOFF_QR} role="img" aria-label={HANDOFF_COPY.qrLabel(url)}>
            <QRCodeSVG
                value={url}
                level={QR_LEVEL}
                marginSize={1}
                bgColor={QR_TRANSPARENT}
                fgColor={QR_INK}
                aria-hidden="true"
                className={cn("block h-auto w-full", fresh && "motion-safe:animate-handoff-fresh")}
            />
            <span className={HANDOFF_LOGO} aria-hidden="true">
                <Mark tone="mono" variant="glyph" className="size-5" />
            </span>
            <span className={HANDOFF_SCAN} aria-hidden="true" />
            {HANDOFF_BRACKETS.map((corner) => (
                <span key={corner} className={cn(HANDOFF_BRACKET, corner)} aria-hidden="true" />
            ))}
        </div>
    );
}
