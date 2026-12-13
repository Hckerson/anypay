"use client";

import { AlertCircleIcon, Coins01Icon, GlobalIcon, Invoice01Icon, Note01Icon, Tick02Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { BillRow } from "@/components/features/bill-row";
import { CopyButton } from "@/components/features/copy-button";
import { StatusTag } from "@/components/ui/status-tag";
import { shortAddress } from "@/lib/address";
import { BILL_COPY } from "@/lib/bill/constants";
import { ADDRESS_COPIED, COPY_ADDRESS_LABEL, NETWORK_LABELS } from "@/lib/constants";
import { formatFiat, formatUsdc } from "@/lib/money";
import { BILL_STATUS_STATES, billBoxOf, spokenFiat } from "@/lib/pay/bill-checkout";
import { BILL_CHECKOUT_COPY } from "@/lib/pay/bill-checkout-copy";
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
    className?: string;
};

export function CheckoutBill({ bill, className }: CheckoutBillProps) {
    const tone = billBoxOf(bill.status);

    return (
        <section aria-label={BILL_CHECKOUT_COPY.region} className={cn(BILL_LIST, className)}>
            <BillRow
                icon={STATUS_ICON[tone]}
                tone={tone}
                title={BILL_COPY.amountDue}
                status={<StatusTag state={bill.status} states={BILL_STATUS_STATES} />}
                subtitle={BILL_CHECKOUT_COPY.reference(bill.reference)}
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
                value={<CopyButton value={bill.destination} label={COPY_ADDRESS_LABEL} copiedLabel={ADDRESS_COPIED} />}
            />
            <BillRow
                icon={Coins01Icon}
                title={BILL_COPY.vendorReceives}
                subtitle={BILL_CHECKOUT_COPY.usdcHint}
                value={formatUsdc(bill.usdcTargetMinor)}
            />
            <BillRow icon={GlobalIcon} title={BILL_CHECKOUT_COPY.network} value={NETWORK_LABELS[bill.network]} />
            <BillRow icon={Note01Icon} title={BILL_COPY.note} subtitle={bill.note || BILL_COPY.noNote} wrap />
        </section>
    );
}
