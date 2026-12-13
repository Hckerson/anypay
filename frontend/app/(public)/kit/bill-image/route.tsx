import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { OgBillCard } from "@/components/brand/og-bill-card";
import { shortAddress } from "@/lib/address";
import { INVOICE_STATUS_MARKS } from "@/lib/bill/constants";
import { OG_SIZE } from "@/lib/brand/constants";
import { ogFonts } from "@/lib/brand/og-fonts";
import { ogColors } from "@/lib/brand/token-colors";
import { KIT_ADDRESS, KIT_BILL } from "@/lib/data/kit";
import { INVOICE_STATUS } from "@/lib/pay/constants";

export function GET() {
    if (process.env.NODE_ENV === "production") notFound();
    return new ImageResponse(
        <OgBillCard
            colors={ogColors()}
            amount={KIT_BILL.amount}
            network={KIT_BILL.network}
            status={INVOICE_STATUS_MARKS[INVOICE_STATUS.OPEN].label}
            paysTo={shortAddress(KIT_ADDRESS)}
        />,
        { ...OG_SIZE, fonts: ogFonts() },
    );
}
