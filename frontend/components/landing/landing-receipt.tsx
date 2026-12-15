import { Mark } from "@/components/brand/mark";
import { ReceiptParty } from "@/components/features/receipt-party";
import { KarauiBadge } from "@/components/ui/karaui-badge";
import { SettleSeam } from "@/components/ui/settle-seam";
import { LANDING_VERIFIED } from "@/lib/landing/copy";
import { LANDING_EXAMPLE_CHIP } from "@/lib/ui/landing";
import {
    RECEIPT_SEAM,
    RECEIPT_SEAM_ROW,
    RECEIPT_STAMP_TONE,
} from "@/lib/ui/receipt";
import { SEAM_SEGMENTS } from "@/lib/ui/settle-seam";
import { cn } from "@/lib/utils/cn";

const COPY = LANDING_VERIFIED.receipt;

export function LandingReceipt() {
    return (
        <figure
            aria-label={`${COPY.example} ${COPY.title}`}
            className="rounded-card border-border bg-card text-text shadow-depth-2 w-full max-w-md border p-(--paddings-lg)"
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden
                        className="bg-foreground text-background grid size-9 shrink-0 place-items-center rounded-xl"
                    >
                        <Mark tone="mono" variant="glyph" className="size-5" />
                    </span>
                    <div className="flex flex-col gap-0.5">
                        <p className="text-h4 font-semibold tracking-tight">
                            {COPY.title}
                        </p>
                        <span className={LANDING_EXAMPLE_CHIP}>
                            {COPY.example}
                        </span>
                    </div>
                </div>
                <KarauiBadge variant="success" dot>
                    {COPY.status}
                </KarauiBadge>
            </div>
            <div className={RECEIPT_SEAM_ROW}>
                <SettleSeam joined={SEAM_SEGMENTS} className={RECEIPT_SEAM} />
                <div
                    aria-hidden
                    className="pointer-events-none absolute end-6 top-1/2 -translate-y-1/2 -rotate-12"
                >
                    <span
                        className={cn(
                            "bg-card text-h4 tracking-stamp block rounded-lg border-2 px-3 py-0.5 font-black",
                            RECEIPT_STAMP_TONE.success,
                        )}
                    >
                        {COPY.stamp}
                    </span>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <ReceiptParty
                    title={COPY.billed}
                    name={<span className="figure">{COPY.billedValue}</span>}
                />
                <ReceiptParty title={COPY.paidIn} name={COPY.paidInValue} />
                <ReceiptParty title={COPY.paidTo} name={COPY.paidToValue} />
                <ReceiptParty title={COPY.networkLabel} name={COPY.network} />
            </div>
        </figure>
    );
}
