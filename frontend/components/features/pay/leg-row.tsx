import { Amount } from "@/components/common/amount";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { LEG_STATUS, type BatchLeg, type LegStatus } from "@/lib/pay/batch";
import { LEG_COPY, PAY_COPY } from "@/lib/pay/pay-copy";
import type { QuoteLine } from "@/lib/pay/quote-lines";

type LegRowProps = {
    leg: BatchLeg;
    line: QuoteLine | undefined;
    href: string | null;
};

const LEG_TONE: Record<LegStatus, BadgeVariant> = {
    [LEG_STATUS.waiting]: "neutral",
    [LEG_STATUS.submitting]: "info",
    [LEG_STATUS.submitted]: "info",
    [LEG_STATUS.landed]: "success",
    [LEG_STATUS.failed]: "error",
};

export function LegRow({ leg, line, href }: LegRowProps) {
    const tone = LEG_TONE[leg.status];

    return (
        <li
            data-status={leg.status}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-(--gaps-md) gap-y-(--gaps-xs) transition-[opacity,translate] duration-(--durations-normal) ease-out starting:opacity-0 motion-safe:starting:translate-y-1"
        >
            <span className="flex size-icon-md items-center justify-center">
                {leg.status === LEG_STATUS.submitting ? (
                    <Spinner size="sm" aria-hidden />
                ) : (
                    <Badge size="dot" variant={tone} aria-label={LEG_COPY[leg.status]} />
                )}
            </span>
            <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">
                    {line?.symbol ?? leg.quoteId}
                </span>
                {href ? (
                    <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-primary-dark underline underline-offset-2"
                    >
                        {PAY_COPY.viewOnExplorer}
                    </a>
                ) : null}
                {leg.error ? (
                    <span className="text-sm text-error">{leg.error.message}</span>
                ) : null}
            </span>
            <span className="flex flex-col items-end gap-(--gaps-xs)">
                {line ? (
                    <Amount
                        value={line.outUsdcMinor}
                        kind="usdc"
                        size="sm"
                        className="font-mono"
                    />
                ) : null}
                <Badge variant={tone}>{LEG_COPY[leg.status]}</Badge>
            </span>
        </li>
    );
}
