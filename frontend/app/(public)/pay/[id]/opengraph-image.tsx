import { ImageResponse } from "next/og";
import { OgBillCard } from "@/components/brand/og-bill-card";
import { OgSiteCard } from "@/components/brand/og-site-card";
import { shortAddress } from "@/lib/address";
import { INVOICE_STATUS_MARKS } from "@/lib/bill/constants";
import { OG_BILL_ALT, OG_CONTENT_TYPE, OG_SIZE } from "@/lib/brand/constants";
import { ogFonts } from "@/lib/brand/og-fonts";
import { ogColors } from "@/lib/brand/token-colors";
import { NETWORK_LABELS } from "@/lib/constants";
import { formatFiat } from "@/lib/money";
import { INVOICE_STATUS } from "@/lib/pay/constants";
import { findPublicInvoice } from "@/lib/pay/server";
import { foundOrNull } from "@/lib/public-read";

export const alt = OG_BILL_ALT;

export const size = OG_SIZE;

export const contentType = OG_CONTENT_TYPE;

export default async function BillOpengraphImage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const invoice = foundOrNull(await findPublicInvoice(id));
    const colors = ogColors();
    const card = invoice ? (
        <OgBillCard
            colors={colors}
            amount={formatFiat(invoice.fiatMinor, invoice.fiatCurrency)}
            network={NETWORK_LABELS[invoice.network]}
            status={invoice.status === INVOICE_STATUS.OPEN ? INVOICE_STATUS_MARKS[INVOICE_STATUS.OPEN].label : null}
            paysTo={shortAddress(invoice.destination)}
        />
    ) : (
        <OgSiteCard colors={colors} />
    );
    return new ImageResponse(card, { ...OG_SIZE, fonts: ogFonts() });
}
