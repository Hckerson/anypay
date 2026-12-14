import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { PREVIEW_ROUTE } from "@/lib/constants";
import { INVOICE_COPY } from "@/lib/invoice/constants";

export function InvoicePromise() {
    return (
        <section className="flex flex-col gap-(--gaps-md)">
            <h1 className="max-w-[24ch] text-h1 text-balance text-text">{INVOICE_COPY.title}</h1>
            <p className="max-w-prose text-lg text-text-secondary">{INVOICE_COPY.lead}</p>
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
