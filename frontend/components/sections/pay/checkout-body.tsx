"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PayBar } from "@/components/features/pay/pay-bar";
import { WalletConnect } from "@/components/features/wallet/wallet-connect";
import { BillSection } from "@/components/sections/pay/bill-section";
import { PaySection } from "@/components/sections/pay/pay-section";
import { toastManager } from "@/components/ui/toast";
import { useInvoice } from "@/lib/hooks/use-invoice";
import { usePayFlow } from "@/lib/hooks/use-pay-flow";
import { CHECKOUT_AREA, CHECKOUT_GRID_CLASS } from "@/lib/pay/classes";
import { PAY_STAGE } from "@/lib/pay/flow";
import { PAY_COPY } from "@/lib/pay/pay-copy";
import { quoteLines } from "@/lib/pay/quote-lines";

type CheckoutBodyProps = {
    id: string;
    selection: string | null;
    onSelect: (mint: string | null) => void;
};

export function CheckoutBody({ id, selection, onSelect }: CheckoutBodyProps) {
    const router = useRouter();
    const { publicKey } = useWallet();
    const owner = publicKey?.toBase58() ?? null;
    const invoice = useInvoice(id).data;
    const flow = usePayFlow(id, owner, selection);
    const lines = flow.quotes
        ? quoteLines(flow.quotes, flow.options, flow.plan)
        : [];
    const receiptPath = invoice?.receiptPath;
    const paid = flow.stage === PAY_STAGE.paid;

    useEffect(() => {
        if (!paid || !receiptPath) return;
        toastManager.add({ title: PAY_COPY.paid, type: "success" });
        router.replace(receiptPath);
    }, [paid, receiptPath, router]);

    return (
        <>
            <div className={CHECKOUT_GRID_CLASS}>
                <div className={CHECKOUT_AREA.bill}>
                    <BillSection invoiceId={id} />
                    <WalletConnect />
                </div>
                <div className={CHECKOUT_AREA.pay}>
                    <PaySection
                        flow={flow}
                        lines={lines}
                        network={invoice?.network ?? null}
                        onPickAnother={() => onSelect(null)}
                    />
                </div>
            </div>
            <PayBar flow={flow} legCount={lines.length} />
        </>
    );
}
