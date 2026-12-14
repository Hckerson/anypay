import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { SettleSeam } from "@/components/ui/settle-seam";
import { PREVIEW_ROUTE } from "@/lib/constants";
import { INVOICE_COPY } from "@/lib/invoice/constants";

export function InvoicePromise() {
    return (
        <section className="flex flex-col gap-(--gaps-lg) lg:pt-(--margins-section-sm)">
            <h1 className="lead-pair max-w-[16ch] text-display text-balance">
                <span>{INVOICE_COPY.titleLead}</span> <span>{INVOICE_COPY.titleRest}</span>
            </h1>
            <p className="max-w-[46ch] text-lg text-pretty text-text-secondary">{INVOICE_COPY.lead}</p>
            <SettleSeam joined={Number.POSITIVE_INFINITY} data-moment="landing-seam" className="relative inset-x-auto my-(--gaps-xs) w-full max-w-xs translate-y-0" />
            <Link
                href={PREVIEW_ROUTE}
                className="inline-flex min-h-target-min w-fit items-center gap-1 rounded-sm text-label text-primary-dark underline-offset-4 hover:underline pointer-coarse:min-h-touch-min"
            >
                {INVOICE_COPY.previewLink}
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-icon-sm cn-rtl-flip" />
            </Link>
        </section>
    );
}
