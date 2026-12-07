"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import OutageNotice from "@/components/buyer-flow/common/outage-notice";
import CheckoutWorkspace from "@/components/buyer-flow/pay/checkout-workspace";
import { useNetworkMode } from "@/components/buyer-flow/providers/network-provider";
import PageLoading from "@/components/buyer-flow/ui/page-loading";
import TerminalState from "@/components/buyer-flow/pay/terminal-state";
import { useInvoice } from "@/lib/buyer-flow/hooks/use-invoice";
import { useLockQuote, useWalletScan } from "@/lib/buyer-flow/hooks/use-payment";
import useQuoteClock from "@/lib/buyer-flow/hooks/use-quote-clock";
import { isBuyerSimulationMode, simulatePayment } from "@/lib/buyer-flow/api";
import type { PaymentStatus, TokenOption } from "@/lib/buyer-flow/types/contracts";

export default function CheckoutFlow({ id }: { id: string }) {
    const wallet = useWallet();
    const { setNetwork } = useNetworkMode();
    const router = useRouter();
    const invoice = useInvoice(id);
    const scan = useWalletScan(id, wallet.connected);
    const lock = useLockQuote();
    const [selected, setSelected] = useState<TokenOption>();
    const [acknowledged, setAcknowledged] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle");
    const [elapsed, setElapsed] = useState(0);
    const [paymentError, setPaymentError] = useState("");
    const [outageVisible, setOutageVisible] = useState(id.toLowerCase().includes("outage"));
    const clock = useQuoteClock(lock.data?.expiresAt);
    const simulationMode = isBuyerSimulationMode();
    const walletAddress = wallet.publicKey?.toBase58();
    const activeToken = selected ?? scan.data?.find((token) => token.coverable);
    const lockQuote = lock.mutate;

    useEffect(() => {
        if (activeToken) lockQuote({ invoiceId: id, token: activeToken, owner: walletAddress });
    }, [activeToken, id, lockQuote, walletAddress]);
    useEffect(() => {
        if (paymentStatus !== "confirming") return;
        const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
        return () => window.clearInterval(timer);
    }, [paymentStatus]);
    useEffect(() => {
        if (invoice.data) setNetwork(invoice.data.network);
    }, [invoice.data, setNetwork]);

    const disabledReason = useMemo(() => {
        if (!wallet.connected) return "Connect a wallet to continue.";
        if (!activeToken) return "Choose an eligible token.";
        if (!activeToken.coverable) return "This token cannot cover the bill.";
        if (!lock.data || lock.isPending) return "Wait for a locked quote.";
        if (clock.expired) return "The quote expired. Refresh it.";
        if (activeToken.safety === "risky" && !acknowledged) return "Acknowledge the token risk to continue.";
        if (paymentStatus !== "idle" && paymentStatus !== "failed") return "Payment is already in progress.";
        return "";
    }, [wallet.connected, activeToken, lock.data, lock.isPending, clock.expired, acknowledged, paymentStatus]);

    async function pay() {
        if (!simulationMode || disabledReason || !activeToken || !lock.data) return;
        setPaymentError("");
        setElapsed(0);
        try {
            await simulatePayment(id, activeToken, lock.data, setPaymentStatus);
            router.push(`/receipt/${id}`);
        } catch {
            setPaymentStatus("failed");
            setPaymentError("The preview could not simulate this payment. No transaction was sent.");
        }
    }

    if (invoice.isLoading) return <PageLoading />;
    if (!invoice.data || invoice.isError) {
        return (
            <main className="checkout-shell">
                <OutageNotice title="We couldn’t load this invoice">Check the link or try again. No wallet action was requested.</OutageNotice>
            </main>
        );
    }
    if (invoice.data.status === "cancelled") return <TerminalState title="This invoice was cancelled" body="The merchant is no longer accepting payment for this invoice." />;
    if (invoice.data.status === "paid") return <TerminalState title="This invoice is already paid" body="A receipt is available for this invoice." href={`/receipt/${id}`} />;

    return (
        <CheckoutWorkspace
            invoice={invoice.data}
            invoiceId={id}
            simulationMode={simulationMode}
            walletConnected={wallet.connected}
            scanLoading={scan.isLoading}
            scanError={scan.isError}
            tokens={scan.data ?? []}
            activeToken={activeToken}
            acknowledged={acknowledged}
            quote={lock.data}
            quotePending={lock.isPending}
            quoteError={lock.isError}
            paymentStatus={paymentStatus}
            elapsed={elapsed}
            paymentError={paymentError}
            busy={["signing", "submitted", "confirming"].includes(paymentStatus)}
            disabledReason={disabledReason}
            quoteExpired={clock.expired}
            outageVisible={outageVisible}
            onRetryPricing={() => {
                setOutageVisible(false);
                void invoice.refetch();
                void scan.refetch();
            }}
            onRetryScan={() => {
                void scan.refetch();
            }}
            onSelectToken={(token) => {
                setSelected(token);
                setAcknowledged(false);
                setPaymentStatus("idle");
                setPaymentError("");
            }}
            onAcknowledge={setAcknowledged}
            onRefreshQuote={() => {
                setPaymentError("");
                if (activeToken) lock.mutate({ invoiceId: id, token: activeToken, owner: walletAddress });
            }}
            onPay={() => {
                void pay();
            }}
        />
    );
}
