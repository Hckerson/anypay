"use client";

import Link from "next/link";
import { IconArrowRight, IconCircleCheck, IconLock } from "@tabler/icons-react";
import Attribution from "@/components/buyer-flow/common/attribution";
import NetworkDisclosure from "@/components/buyer-flow/common/network-disclosure";
import PaymentProgress from "@/components/buyer-flow/pay/payment-progress";
import LockedQuoteCard from "@/components/buyer-flow/pay/locked-quote-card";
import Button from "@/components/buyer-flow/ui/button";
import Card from "@/components/buyer-flow/ui/card";
import type { Invoice, LockedQuote, PaymentStatus, TokenOption } from "@/lib/buyer-flow/types/contracts";

interface CheckoutSidebarProps {
    invoice: Invoice;
    invoiceId: string;
    simulationMode: boolean;
    quote?: LockedQuote;
    token?: TokenOption;
    quotePending: boolean;
    quoteError: boolean;
    paymentStatus: PaymentStatus;
    elapsed: number;
    paymentError: string;
    busy: boolean;
    disabledReason: string;
    quoteExpired: boolean;
    onRefreshQuote: () => void;
    onPay: () => void;
}

export default function CheckoutSidebar(props: CheckoutSidebarProps) {
    const { invoice, invoiceId, simulationMode, quote, token, quotePending, quoteError, paymentStatus, elapsed, paymentError, busy, disabledReason, quoteExpired, onRefreshQuote, onPay } = props;
    return (
        <aside className="checkout-side">
            {quote && token ? (
                <LockedQuoteCard quote={quote} refreshing={quotePending} onRefresh={onRefreshQuote} />
            ) : (
                <Card className="quote-card quote-card--empty">
                    <IconLock size={22} />
                    <h2>Your quote will appear here</h2>
                    <p>Connect a wallet and choose a coverable token to lock {simulationMode ? "a simulated amount" : "an amount"} for 60 seconds.</p>
                </Card>
            )}
            {quoteError && (
                <div className="notice notice--error" role="alert">
                    <div>
                        <strong>Couldn’t load the {simulationMode ? "test " : ""}quote.</strong>
                        <p>No payment was sent. {token ? "Try loading the quote again." : "Choose a token to try again."}</p>
                        {token && (
                            <Button variant="secondary" size="sm" onClick={onRefreshQuote}>
                                Retry quote
                            </Button>
                        )}
                    </div>
                </div>
            )}
            {paymentStatus !== "idle" && (
                <Card className="progress-card">
                    <PaymentProgress status={paymentStatus} elapsed={elapsed} />
                    {paymentStatus === "success" && (
                        <div className="verified-state">
                            <IconCircleCheck size={24} />
                            <div>
                                <strong>Preview payment simulated</strong>
                                <p>No transaction was sent and no on-chain verification took place.</p>
                            </div>
                        </div>
                    )}
                </Card>
            )}
            {paymentError && (
                <div className="notice notice--warning" role="alert">
                    <div>
                        <strong>Nothing was sent</strong>
                        <p>{paymentError}</p>
                    </div>
                </div>
            )}
            {paymentStatus === "success" ? (
                <Link className="button button--metallic button--lg button--full" href={`/receipt/${invoiceId}`}>
                    View preview receipt <IconArrowRight size={18} />
                </Link>
            ) : (
                <Button size="lg" className="button--full" loading={busy} disabled={!simulationMode || Boolean(disabledReason)} onClick={onPay} icon={<IconLock size={17} />}>
                    {busy ? "Payment in progress" : simulationMode ? (quoteExpired && quote ? "Price changed, refresh" : "Simulate payment") : "Live payment unavailable"}
                </Button>
            )}
            {(disabledReason || !simulationMode) && !busy && (
                <p className="disabled-reason" role="status">
                    {!simulationMode ? "Live wallet transaction signing is not enabled yet." : disabledReason}
                </p>
            )}
            <div className="side-disclosures">
                <NetworkDisclosure network={invoice.network} />
                <Attribution source="geckoterminal" simulated={simulationMode} />
            </div>
        </aside>
    );
}
