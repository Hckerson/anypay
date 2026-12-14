"use client";

import { AlertDiamondIcon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { BlastRadiusChip } from "@/components/features/blast-radius-chip";
import { ConsequenceSentence } from "@/components/features/consequence-sentence";
import { QrShareIssues } from "@/components/features/qr-share-issues";
import { QrShareReadback } from "@/components/features/qr-share-readback";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { QR_DENSE_VERSION, QR_PRINT_MM_PER_MODULE, QR_QUIET_ZONE, QR_SHARE_COPY, QR_SHARE_SIZE, type QrMessages } from "@/lib/pay/share-copy";
import { mapFieldState } from "@/lib/pay/split";
import { checkQrUrl, fillTemplate } from "@/lib/qr/check";
import { decodeQr, encodeQr } from "@/lib/qr/encode";
import type { QrCode } from "@/lib/types";
import { QR_SHARE_BOX, QR_SHARE_READBACK, QR_SHARE_ROOT } from "@/lib/ui/qr-share";
import { cn } from "@/lib/utils/cn";

const FADE = [{ opacity: 0.25, transform: "scale(0.97)" }, { opacity: 1, transform: "scale(1)" }];
const MS = 1000;
const MM_PER_CM = 10;

type QrShareProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    publicOrigin?: string;
    size?: number;
    denseVersion?: number;
    messages?: Partial<QrMessages>;
    verifiedText?: string;
    mismatchText?: string;
};

export function QrShare({ value, defaultValue = "", onValueChange, publicOrigin, size = QR_SHARE_SIZE, denseVersion = QR_DENSE_VERSION, messages, verifiedText = QR_SHARE_COPY.verifiedText, mismatchText = QR_SHARE_COPY.mismatchText, className, ...props }: QrShareProps) {
    const [inner, setInner] = useState(defaultValue);
    const url = value ?? inner;
    const svgRef = useRef<SVGSVGElement>(null);
    const reduced = usePrefersReducedMotion();
    const code = useMemo<QrCode | null>(() => {
        try {
            return url ? encodeQr(url) : null;
        } catch {
            return null;
        }
    }, [url]);
    const verified = code ? decodeQr(code.modules) === url : false;
    const issues = checkQrUrl(url, { publicOrigin, denseVersion, messages });

    useEffect(() => {
        if (!svgRef.current || reduced) return;
        svgRef.current.animate(FADE, { duration: MOTION_DURATION.normal * MS, easing: `cubic-bezier(${MOTION_EASE.out.join(",")})` });
    }, [code, reduced]);

    const update = (next: string) => {
        if (value === undefined) setInner(next);
        onValueChange?.(next);
    };

    const total = code ? code.size + QR_QUIET_ZONE * 2 : 0;
    const path = code ? code.modules.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x + QR_QUIET_ZONE} ${y + QR_QUIET_ZONE}h1v1h-1z` : ""))).join("") : "";
    const values = code
        ? {
              count: String([...url].length),
              modules: `${code.size}×${code.size}`,
              print: `${(((code.size + QR_QUIET_ZONE * 2) * QR_PRINT_MM_PER_MODULE) / MM_PER_CM).toFixed(1)} cm`,
          }
        : null;

    return (
        <div data-slot="qr-share" data-ui-state={mapFieldState({ warning: true })} className={cn(QR_SHARE_ROOT, className)} {...props}>
            <div data-slot="qr-share-radius" className="grid gap-1.5">
                <div className="flex flex-wrap gap-1.5">
                    {QR_SHARE_COPY.radius.map((chip) => (
                        <BlastRadiusChip key={chip.label} tone={chip.tone} label={chip.label} />
                    ))}
                </div>
                <ConsequenceSentence state="warning">{QR_SHARE_COPY.consequence}</ConsequenceSentence>
            </div>
            {code ? (
                <div className={QR_SHARE_BOX}>
                    <svg ref={svgRef} role="img" aria-label={QR_SHARE_COPY.codeLabel(url)} viewBox={`0 0 ${total} ${total}`} width={size} height={size} shapeRendering="crispEdges">
                        <path d={path} fill="currentColor" />
                    </svg>
                </div>
            ) : null}
            <div className="grid w-full gap-1.5">
                <p className={QR_SHARE_READBACK}>
                    <QrShareReadback url={url} />
                </p>
                {code && values ? (
                    verified ? (
                        <p className="m-0 flex items-start gap-1.5 text-caption text-muted-foreground">
                            <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={1.8} aria-hidden className="mt-px size-3.5 shrink-0 text-success" />
                            <span>{fillTemplate(verifiedText, values)}</span>
                        </p>
                    ) : (
                        <p role="alert" className="m-0 flex items-start gap-1.5 text-caption text-error">
                            <HugeiconsIcon icon={AlertDiamondIcon} strokeWidth={1.8} aria-hidden className="mt-px size-3.5 shrink-0" />
                            {mismatchText}
                        </p>
                    )
                ) : null}
            </div>
            <QrShareIssues issues={issues} onFix={update} />
        </div>
    );
}
