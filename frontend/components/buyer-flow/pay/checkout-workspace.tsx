"use client";

import { IconShieldCheck } from "@tabler/icons-react";
import OutageNotice from "@/components/buyer-flow/common/outage-notice";
import BillSummary from "@/components/buyer-flow/pay/bill-summary";
import CheckoutSidebar from "@/components/buyer-flow/pay/checkout-sidebar";
import TokenOptions from "@/components/buyer-flow/pay/token-options";
import WalletAssets from "@/components/buyer-flow/pay/wallet-assets";
import WalletControl from "@/components/buyer-flow/pay/wallet-control";
import Button from "@/components/buyer-flow/ui/button";
import Card from "@/components/buyer-flow/ui/card";
import Skeleton from "@/components/buyer-flow/ui/skeleton";
import type { Invoice, LockedQuote, PaymentStatus, TokenOption } from "@/lib/buyer-flow/types/contracts";

interface CheckoutWorkspaceProps {
    invoice: Invoice;
    invoiceId: string;
    simulationMode: boolean;
    walletConnected: boolean;
    scanLoading: boolean;
    scanError: boolean;
    tokens: TokenOption[];
    activeToken?: TokenOption;
    acknowledged: boolean;
    quote?: LockedQuote;
    quotePending: boolean;
    quoteError: boolean;
    paymentStatus: PaymentStatus;
    elapsed: number;
    paymentError: string;
    busy: boolean;
    disabledReason: string;
    quoteExpired: boolean;
    outageVisible: boolean;
    onRetryPricing: () => void;
    onRetryScan: () => void;
    onSelectToken: (token: TokenOption) => void;
    onAcknowledge: (acknowledged: boolean) => void;
    onRefreshQuote: () => void;
    onPay: () => void;
}

export default function CheckoutWorkspace(props: CheckoutWorkspaceProps) {
    const { invoice, invoiceId, simulationMode, walletConnected, scanLoading, scanError, tokens, activeToken, acknowledged, quote, quotePending, quoteError, paymentStatus, elapsed, paymentError, busy, disabledReason, quoteExpired, outageVisible, onRetryPricing, onRetryScan, onSelectToken, onAcknowledge, onRefreshQuote, onPay } = props;
    return (
        <main className="checkout-shell">
            <div className="checkout-heading">
                <div>
                    <p className="eyebrow">{simulationMode ? "Checkout preview" : "Checkout"}</p>
                    <h1>Pay the bill</h1>
                    <p>{simulationMode ? "Review the invoice and preview a simulated payment." : "Review the invoice. Live transaction signing is not available yet."}</p>
                </div>
                <div className="secure-note">
                    <IconShieldCheck size={17} />
                    <span>No transaction will be sent.</span>
                </div>
            </div>
            <BillSummary invoice={invoice} />
            {outageVisible && (
                <div className="outage-stack">
                    <OutageNotice title="Test pricing is temporarily paused">This scenario demonstrates a pricing outage. Retry to continue with the local simulation.</OutageNotice>
                    <Button variant="secondary" size="sm" onClick={onRetryPricing}>
                        Retry pricing
                    </Button>
                </div>
            )}
            <div className="checkout-grid">
                <div className="checkout-main">
                    <div className="checkout-wallet-row">
                        <Card eyebrow="Your wallet" title={walletConnected ? "Wallet connected" : "Connect wallet"}>
                            <WalletControl />
                        </Card>
                        <WalletAssets />
                    </div>
                    {walletConnected && scanLoading && (
                        <Card>
                            <Skeleton lines={4} />
                        </Card>
                    )}
                    {walletConnected && scanError && (
                        <div className="outage-stack">
                            <OutageNotice title="We couldn’t load wallet options">Nothing was signed. Check your connection and retry.</OutageNotice>
                            <Button variant="secondary" size="sm" onClick={onRetryScan}>
                                Retry wallet scan
                            </Button>
                        </div>
                    )}
                </div>
                <TokenOptions connected={walletConnected} loading={scanLoading} error={scanError} tokens={tokens} selectedMint={activeToken?.mint} acknowledged={acknowledged} simulationMode={simulationMode} onSelect={onSelectToken} onAcknowledge={onAcknowledge} />
                <CheckoutSidebar invoice={invoice} invoiceId={invoiceId} simulationMode={simulationMode} quote={quote} token={activeToken} quotePending={quotePending} quoteError={quoteError} paymentStatus={paymentStatus} elapsed={elapsed} paymentError={paymentError} busy={busy} disabledReason={disabledReason} quoteExpired={quoteExpired} onRefreshQuote={onRefreshQuote} onPay={onPay} />
            </div>
        </main>
    );
}
