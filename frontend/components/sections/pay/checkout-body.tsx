"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PayBar } from "@/components/features/pay/pay-bar";
import { RiskyConfirmDialog } from "@/components/features/pay/risky-confirm-dialog";
import { WalletConnect } from "@/components/features/wallet/wallet-connect";
import { BillSection } from "@/components/sections/pay/bill-section";
import { PaySection } from "@/components/sections/pay/pay-section";
import { TokenPickerSection } from "@/components/sections/pay/token-picker-section";
import { toastManager } from "@/components/ui/toast";
import { useInvoice } from "@/lib/hooks/use-invoice";
import { usePayFlow, type PayFlow } from "@/lib/hooks/use-pay-flow";
import { CHECKOUT_AREA, CHECKOUT_GRID_CLASS } from "@/lib/pay/classes";
import { needsRiskyConfirm, PAY_STAGE } from "@/lib/pay/flow";
import { PAY_COPY } from "@/lib/pay/pay-copy";
import { tokenLabel } from "@/lib/pay/picker";
import { PICKER_ROW_ID_PREFIX, PICKER_TITLE_ID } from "@/lib/pay/picker-constants";
import { quoteLines } from "@/lib/pay/quote-lines";
import type { Network } from "@/lib/wallet/config";

const pickerFocusTarget = (mint: string | undefined): HTMLElement | null =>
    (mint ? document.getElementById(`${PICKER_ROW_ID_PREFIX}${mint}`) : null) ??
    document.getElementById(PICKER_TITLE_ID);

type CheckoutBodyProps = {
    id: string;
    network: Network;
    selection: string | null;
    onSelect: (mint: string | null) => void;
};

export function CheckoutBody({
    id,
    network,
    selection,
    onSelect,
}: CheckoutBodyProps) {
    const router = useRouter();
    const { publicKey } = useWallet();
    const owner = publicKey?.toBase58() ?? null;
    const invoice = useInvoice(id).data;
    const flow = usePayFlow(id, owner, selection);
    const [confirming, setConfirming] = useState(false);
    const cancelled = useRef(false);
    const { option } = flow;
    const guarded: PayFlow = {
        ...flow,
        pay: () => (needsRiskyConfirm(option) ? setConfirming(true) : flow.pay()),
    };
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
                <div className={CHECKOUT_AREA.picker}>
                    <TokenPickerSection
                        id={id}
                        owner={owner}
                        network={network}
                        selectedMint={selection}
                        onSelect={onSelect}
                        sponsored={flow.pickerSponsored}
                    />
                </div>
                <div className={CHECKOUT_AREA.pay}>
                    <PaySection
                        flow={guarded}
                        lines={lines}
                        network={network}
                        onPickAnother={() => onSelect(null)}
                    />
                </div>
            </div>
            <PayBar flow={guarded} legCount={lines.length} />
            <RiskyConfirmDialog
                open={confirming && option !== null}
                token={
                    option
                        ? tokenLabel(option.symbol, option.name, option.mint)
                        : ""
                }
                reasons={option?.reasons ?? []}
                finalFocus={() =>
                    cancelled.current ? pickerFocusTarget(option?.mint) : true
                }
                onConfirm={() => {
                    cancelled.current = false;
                    setConfirming(false);
                    flow.pay();
                }}
                onCancel={() => {
                    cancelled.current = true;
                    setConfirming(false);
                }}
            />
        </>
    );
}
