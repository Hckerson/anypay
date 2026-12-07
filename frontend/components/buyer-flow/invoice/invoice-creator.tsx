"use client";

import { IconArrowRight, IconInfoCircle } from "@tabler/icons-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useMemo, useState } from "react";
import Attribution from "@/components/buyer-flow/common/attribution";
import NetworkDisclosure from "@/components/buyer-flow/common/network-disclosure";
import InvoiceCreatorShell from "@/components/buyer-flow/invoice/invoice-creator-shell";
import { useNetworkMode } from "@/components/buyer-flow/providers/network-provider";
import Button from "@/components/buyer-flow/ui/button";
import Card from "@/components/buyer-flow/ui/card";
import Input from "@/components/buyer-flow/ui/input";
import Skeleton from "@/components/buyer-flow/ui/skeleton";
import AmountCurrency from "@/components/buyer-flow/invoice/amount-currency";
import DestinationField from "@/components/buyer-flow/invoice/destination-field";
import ShareOutputs from "@/components/buyer-flow/invoice/share-outputs";
import { CURRENCY_DECIMALS, SAMPLE_WALLET } from "@/lib/buyer-flow/constants";
import { useCreateInvoice, useFxQuote } from "@/lib/buyer-flow/hooks/use-invoice";
import { isBuyerSimulationMode } from "@/lib/buyer-flow/api";
import { formatUsdc, parseDecimalToInteger } from "@/lib/buyer-flow/money";
import { createTestIdempotencyKey } from "@/lib/buyer-flow/pay/test-mode-storage";
import { validateInvoice } from "@/lib/buyer-flow/validations/invoice";
import type { Currency } from "@/lib/buyer-flow/types/contracts";

export default function InvoiceCreator() {
    const simulationMode = isBuyerSimulationMode();
    const wallet = useWallet();
    const connectedAddress = wallet.publicKey?.toBase58() ?? null;
    const [amount, setAmount] = useState("250,000");
    const [currency, setCurrency] = useState<Currency>("NGN");
    const [destination, setDestination] = useState(SAMPLE_WALLET);
    const [note, setNote] = useState("Weekend catering deposit");
    const [submitError, setSubmitError] = useState("");
    const { network } = useNetworkMode();
    const [submitted, setSubmitted] = useState(false);
    const parsedAmount = parseDecimalToInteger(amount, CURRENCY_DECIMALS[currency]);
    const fx = useFxQuote(currency, parsedAmount);
    const create = useCreateInvoice();
    const errors = useMemo(() => (submitted ? validateInvoice(amount, currency, destination, note) : {}), [submitted, amount, currency, destination, note]);

    function submit(event: React.FormEvent) {
        event.preventDefault();
        setSubmitted(true);
        setSubmitError("");
        const nextErrors = validateInvoice(amount, currency, destination, note);
        if (Object.keys(nextErrors).length > 0) return;
        const amountMinor = parseDecimalToInteger(amount, CURRENCY_DECIMALS[currency]);
        if (!amountMinor) return;
        try {
            create.mutate({
                amountMinor,
                currency,
                destination,
                note: note || undefined,
                network,
                idempotencyKey: createTestIdempotencyKey(),
            });
        } catch {
            setSubmitError("We couldn’t prepare this invoice. Nothing was charged. Please try again.");
        }
    }

    if (create.data)
        return (
            <InvoiceCreatorShell simulationMode={simulationMode}>
                <ShareOutputs
                    invoice={create.data}
                    onReset={() => {
                        create.reset();
                        setSubmitted(false);
                    }}
                />
            </InvoiceCreatorShell>
        );

    return (
        <InvoiceCreatorShell simulationMode={simulationMode}>
            <Card className="creator-card">
                <div className="form-heading">
                    <span className="section-index">01</span>
                    <div>
                        <p className="eyebrow">New invoice</p>
                        <h1>What are you getting paid?</h1>
                        <p>{simulationMode ? "Set a familiar fiat amount and preview how it could look at checkout. This demo does not move funds." : "Create a fiat-priced invoice using the connected AnyPay API."}</p>
                    </div>
                </div>
                <form onSubmit={submit} noValidate>
                    <AmountCurrency amount={amount} currency={currency} error={errors.amount} onAmount={setAmount} onCurrency={setCurrency} />
                    <div className="indicative-box">
                        <div>
                            <span>Indicative merchant receive</span>
                            {fx.isLoading ? <Skeleton lines={1} /> : fx.isError || !fx.data ? <strong>FX temporarily unavailable</strong> : <strong>≈ {formatUsdc(fx.data.usdcMinor)}</strong>}
                        </div>
                        <div className="data-meta">
                            <span>
                                <IconInfoCircle size={13} /> {simulationMode ? "Indicative test estimate. Final amount is set at checkout." : "Indicative API estimate. Final amount is set at checkout."}
                            </span>
                            <Attribution simulated={simulationMode} />
                        </div>
                    </div>
                    <DestinationField value={destination} error={errors.destination} connectedAddress={connectedAddress} onChange={setDestination} onUseConnected={() => connectedAddress && setDestination(connectedAddress)} />
                    <Input label="Note for the buyer" name="note" value={note} error={errors.note} maxLength={120} placeholder="What is this payment for?" onChange={(event) => setNote(event.target.value)} hint={`${note.length}/120 · Optional`} />
                    {simulationMode && network === "mainnet" && (
                        <div className="notice notice--warning network-preview-warning" role="status">
                            Mainnet invoice creation is not enabled in the simulation. No funds can move.
                        </div>
                    )}
                    {(create.isError || submitError) && (
                        <div className="notice notice--error" role="alert">
                            {submitError || (create.error instanceof Error ? create.error.message : simulationMode ? "We couldn’t create this test invoice. Nothing was charged. Try again." : "The API could not create this invoice. Check the API connection and try again.")}
                        </div>
                    )}
                    <Button type="submit" size="lg" loading={create.isPending} icon={<IconArrowRight size={18} />} className="button--full">
                        Create invoice
                    </Button>
                    <div className="form-foot">
                        <NetworkDisclosure network={network} />
                        <span>One invoice · One destination</span>
                    </div>
                </form>
            </Card>
        </InvoiceCreatorShell>
    );
}
