"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Attribution } from "@/components/features/attribution";
import { WalletTrigger } from "@/components/features/wallet-trigger";
import { CheckoutDetail } from "@/components/sections/checkout-detail";
import { DustPlan } from "@/components/sections/dust-plan";
import { TestMoneyHelp } from "@/components/sections/test-money-help";
import { TokenChoice } from "@/components/sections/token-choice";
import { WalletConnect } from "@/components/sections/wallet-connect";
import { Button } from "@/components/ui/button";
import { DialogCreateHandle } from "@/components/ui/dialog";
import { announce } from "@/lib/announce";
import type { InvoiceResponseDto } from "@/lib/contract/schemas";
import { usePayFlow } from "@/lib/hooks/use-pay-flow";
import { useScan } from "@/lib/hooks/use-scan";
import { useWalletConnect } from "@/lib/hooks/use-wallet-connect";
import { BATCH_PHASE } from "@/lib/pay/batch";
import { PLAN_CHOICE } from "@/lib/pay/constants";
import { nothingCovers, PAY_STAGE } from "@/lib/pay/flow";
import { PAY_COPY, PAY_SECTION_TITLE } from "@/lib/pay/pay-copy";

const DEVNET = "DEVNET";

const LINE_CLASS = "m-0 text-sm text-text-secondary";

type CheckoutPayProps = {
    invoice: Pick<InvoiceResponseDto, "id" | "network" | "receiptPath">;
    initialMint: string | null;
};

export function CheckoutPay({ invoice, initialMint }: CheckoutPayProps) {
    const router = useRouter();
    const wallet = useWalletConnect();
    const [walletDialog] = useState(DialogCreateHandle);
    const owner = wallet.address;
    const scan = useScan(invoice.id, owner);
    const [picked, setPicked] = useState<string | null | undefined>(undefined);
    const options = scan.data?.options ?? [];
    const wanted = initialMint === PLAN_CHOICE || options.some((option) => option.mint === initialMint) ? initialMint : null;
    const selection = picked !== undefined ? picked : nothingCovers(options) ? PLAN_CHOICE : wanted;
    const flow = usePayFlow(invoice.id, owner, selection, invoice.network);
    const boughtNow = flow.batch.phase !== BATCH_PHASE.idle;

    useEffect(() => {
        if (flow.stage !== PAY_STAGE.paid || !boughtNow) return;
        announce(PAY_COPY.paid);
        router.replace(invoice.receiptPath);
    }, [boughtNow, flow.stage, invoice.receiptPath, router]);

    const cancel = () => {
        flow.reset();
        setPicked(null);
    };

    const payRest = () => {
        cancel();
        void scan.refetch();
    };

    return (
        <section aria-label={PAY_SECTION_TITLE} className="flex flex-col gap-(--gaps-md)">
            {owner ? <WalletTrigger wallet={wallet} handle={walletDialog} className="self-start" /> : null}
            {flow.stage === PAY_STAGE.connect ? (
                <>
                    <p className={LINE_CLASS}>{PAY_COPY.connect}</p>
                    {owner ? null : <WalletTrigger wallet={wallet} handle={walletDialog} className="self-start" />}
                </>
            ) : null}
            {owner && scan.isFetching && !scan.data ? <p role="status" className={LINE_CLASS}>{PAY_COPY.pick}</p> : null}
            {scan.data ? (
                <TokenChoice
                    scan={scan.data}
                    value={selection === PLAN_CHOICE ? null : selection}
                    onValueChange={(mint) => {
                        flow.reset();
                        setPicked(mint);
                    }}
                    stale={scan.isFetching}
                    busy={flow.stage === PAY_STAGE.paying}
                    renderDetail={(option, close) => (
                        <CheckoutDetail
                            flow={flow}
                            option={option}
                            onCancel={() => {
                                close();
                                cancel();
                            }}
                        />
                    )}
                    empty={invoice.network === DEVNET ? <TestMoneyHelp address={owner} onCheckAgain={() => void scan.refetch()} /> : null}
                />
            ) : null}
            {flow.mode === "plan" ? (
                <div className="flex flex-col gap-(--gaps-md)">
                    {flow.plan ? <DustPlan plan={flow.plan} /> : null}
                    {flow.stage === PAY_STAGE.notPayable ? <p className={LINE_CLASS}>{PAY_COPY.notPayable}</p> : null}
                    <CheckoutDetail flow={flow} option={null} onCancel={cancel} />
                </div>
            ) : null}
            {flow.stage === PAY_STAGE.partial ? (
                <div className="flex flex-col items-start gap-(--gaps-sm)">
                    <p role="status" className="m-0 text-base text-text">
                        {PAY_COPY.partial}
                    </p>
                    <Button onClick={payRest}>{PAY_COPY.payRest}</Button>
                </div>
            ) : null}
            {scan.data || flow.plan ? <Attribution source="coingecko" className="self-start" /> : null}
            <WalletConnect wallet={wallet} handle={walletDialog} />
        </section>
    );
}
