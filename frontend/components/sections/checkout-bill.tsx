"use client";

import { AlertCircleIcon, Coins01Icon, GlobalIcon, Invoice01Icon, Note01Icon, Tick02Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { BillRow } from "@/components/features/bill-row";
import { CopyButton } from "@/components/features/copy-button";
import { shortAddress } from "@/lib/address";
import { BILL_COPY } from "@/lib/bill/constants";
import { ADDRESS_COPIED, NETWORK_LABELS } from "@/lib/constants";
import { PAY_COPY } from "@/lib/pay/pay-copy";
import { formatFiat, formatUsdcAmount } from "@/lib/money";
import { billBoxOf, billSubtitle, spokenFiat } from "@/lib/pay/bill-checkout";
import { BILL_CHECKOUT_COPY, BILL_STATUS_WORD } from "@/lib/pay/bill-checkout-copy";
import type { BillBoxTone, CheckoutBill as Bill } from "@/lib/types/bill-checkout";
import { BILL_LIST } from "@/lib/ui/bill-checkout";
import { cn } from "@/lib/utils/cn";

const STATUS_ICON: Record<BillBoxTone, typeof Invoice01Icon> = {
    due: Invoice01Icon,
    paid: Tick02Icon,
    attention: AlertCircleIcon,
    alert: AlertCircleIcon,
};

type CheckoutBillProps = {
    bill: Bill;
    paidVia?: string | null;
    className?: string;
};

export function CheckoutBill({ bill, paidVia, className }: CheckoutBillProps) {
    const tone = billBoxOf(bill.status);

    return (
        <section aria-label={BILL_CHECKOUT_COPY.region} className={cn(BILL_LIST, className)}>
            <BillRow
                icon={STATUS_ICON[tone]}
                tone={tone}
                live
                title={BILL_COPY.amountDue}
                status={{ key: bill.status, label: BILL_STATUS_WORD[bill.status], tone }}
                subtitle={billSubtitle(bill.status, bill.reference, paidVia)}
                value={
                    <>
                        <span aria-hidden>{formatFiat(bill.fiatMinor, bill.fiatCurrency)}</span>
                        <span className="sr-only">{spokenFiat(bill.fiatMinor, bill.fiatCurrency)}</span>
                    </>
                }
            />
            <BillRow
                icon={Wallet01Icon}
                title={BILL_COPY.paysTo}
                subtitle={
                    <span className="addr" title={bill.destination}>
                        {shortAddress(bill.destination)}
                    </span>
                }
                value={<CopyButton value={bill.destination} label={PAY_COPY.copyVendorAddress} copiedLabel={ADDRESS_COPIED} />}
            />
            <BillRow
                icon={Coins01Icon}
                title={BILL_COPY.vendorReceives}
                subtitle={BILL_CHECKOUT_COPY.usdcHint}
                value={formatUsdcAmount(bill.usdcTargetMinor)}
            />
            <BillRow icon={GlobalIcon} title={BILL_CHECKOUT_COPY.network} value={NETWORK_LABELS[bill.network]} />
            <BillRow icon={Note01Icon} title={BILL_COPY.note} subtitle={bill.note || BILL_COPY.noNote} wrap />
        </section>
    );
}
