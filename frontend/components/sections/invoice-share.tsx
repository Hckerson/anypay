"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useId, useRef } from "react";
import { InvoiceShareTarget } from "@/components/sections/invoice-share-target";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { announce } from "@/lib/announce";
import type { InvoiceResponseDto, ShareLinksResponseDto } from "@/lib/contract/schemas";
import { useShareLinks } from "@/lib/hooks/use-share-links";
import { INVOICE_COPY } from "@/lib/invoice/constants";
import { SITE_URL } from "@/lib/constants";
import { formatFiat, formatUsdcAmount } from "@/lib/money";

const QR_PX = 192;

const LINKS_GRID = "grid grid-cols-[minmax(0,1fr)] gap-(--gaps-xl) sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start";

type InvoiceShareProps = { invoice: InvoiceResponseDto; seedLinks: ShareLinksResponseDto | null; onReset: () => void };

export function InvoiceShare({ invoice, seedLinks, onReset }: InvoiceShareProps) {
    const headingId = useId();
    const headingRef = useRef<HTMLHeadingElement>(null);
    const links = useShareLinks(invoice.id, seedLinks);
    const checkoutUrl = new URL(invoice.checkoutPath, SITE_URL).toString();
    useEffect(() => {
        headingRef.current?.focus();
        announce(INVOICE_COPY.ready);
    }, []);
    return (
        <section aria-labelledby={headingId} className="flex flex-col gap-(--gaps-xl) rounded-card border border-border bg-background-alt p-(--paddings-lg)">
            <div className="flex flex-col gap-(--gaps-xs)">
                <h2 id={headingId} ref={headingRef} tabIndex={-1} className="text-h3 text-text outline-none">
                    {INVOICE_COPY.ready}
                </h2>
                <p className="figure text-base text-text-secondary">
                    {INVOICE_COPY.readySummary(formatFiat(invoice.fiatMinor, invoice.fiatCurrency), formatUsdcAmount(invoice.usdcTargetMinor))}
                </p>
            </div>
            <InvoiceShareTarget label={INVOICE_COPY.checkoutLink} value={checkoutUrl} />
            {links.isPending ? (
                <div className={LINKS_GRID}>
                    <div className="flex flex-col items-center gap-(--gaps-sm)">
                        <Skeleton className="rounded-md" style={{ inlineSize: QR_PX, blockSize: QR_PX }} />
                        <p className="flex items-center gap-(--gaps-sm) text-label text-text-secondary">
                            <Spinner size="xs" aria-label={INVOICE_COPY.linksLoading} />
                            <span aria-hidden>{INVOICE_COPY.linksLoading}</span>
                        </p>
                    </div>
                    <div className="flex flex-col gap-(--gaps-xs)">
                        <span className="text-label text-text">{INVOICE_COPY.blink}</span>
                        <Skeleton className="h-control-md rounded-md" />
                    </div>
                </div>
            ) : null}
            {links.isError ? (
                <div className="flex items-center gap-(--gaps-md) text-sm text-text-secondary">
                    {INVOICE_COPY.linksFailed}
                    <Button variant="outline" size="xs" onClick={() => links.refetch()}>{INVOICE_COPY.retry}</Button>
                </div>
            ) : null}
            {links.data ? (
                <div className={LINKS_GRID}>
                    <figure className="flex flex-col items-center gap-(--gaps-sm)">
                        <QRCodeSVG value={links.data.solanaPayUrl} size={QR_PX} marginSize={2} title={INVOICE_COPY.scanAlt} className="rounded-md bg-white" />
                        <figcaption className="text-label text-text">{INVOICE_COPY.scan}</figcaption>
                    </figure>
                    <InvoiceShareTarget label={INVOICE_COPY.blink} value={links.data.blinkUrl} />
                </div>
            ) : null}
            <div className="flex flex-wrap gap-(--gaps-sm)">
                <Button render={<Link href={invoice.checkoutPath} />}>{INVOICE_COPY.openCheckout}</Button>
                <Button variant="ghost" onClick={onReset}>{INVOICE_COPY.another}</Button>
            </div>
        </section>
    );
}
