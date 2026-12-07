"use client";

import { IconArrowRight, IconCircleCheck, IconPlus, IconShare } from "@tabler/icons-react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import CopyButton from "@/components/buyer-flow/common/copy-button";
import NetworkDisclosure from "@/components/buyer-flow/common/network-disclosure";
import Button from "@/components/buyer-flow/ui/button";
import Card from "@/components/buyer-flow/ui/card";
import { copyToClipboard } from "@/lib/utils/copy-to-clipboard";
import { isBuyerSimulationMode } from "@/lib/buyer-flow/api";
import type { Invoice } from "@/lib/buyer-flow/types/contracts";

export default function ShareOutputs({ invoice, onReset }: { invoice: Invoice; onReset: () => void }) {
    const simulationMode = isBuyerSimulationMode();
    const [shareMessage, setShareMessage] = useState("");
    const fullCheckout = typeof window === "undefined" ? invoice.checkoutUrl : `${window.location.origin}${invoice.checkoutUrl}`;

    async function share() {
        setShareMessage("");
        if (navigator.share) {
            try {
                await navigator.share({
                    title: "Pay with AnyPay",
                    text: invoice.note ?? "Invoice",
                    url: fullCheckout,
                });
                setShareMessage("Checkout link shared.");
                return;
            } catch (error) {
                if (error instanceof DOMException && error.name === "AbortError") return;
            }
        }

        try {
            if (await copyToClipboard(fullCheckout)) {
                setShareMessage("Checkout link copied.");
                return;
            }
        } catch {
            setShareMessage("We couldn’t copy the link. Copy it from the checkout link field instead.");
            return;
        }

        setShareMessage("We couldn’t copy the link. Copy it from the checkout link field instead.");
    }
    return (
        <Card className="ticket success-ticket">
            <div className="success-mark">
                <IconCircleCheck size={24} />
                <span>Invoice ready</span>
            </div>
            <h1>Send it. Get paid.</h1>
            <p className="lede">{simulationMode ? "Preview share links and QR output. These simulated links do not create an on-chain payment." : "Invoice created by the API. Payment execution is not enabled in this frontend yet."}</p>
            <div className="ticket__tear" />
            <div className="share-grid">
                <div className="qr-wrap">
                    {invoice.solanaPayUrl ? <QRCodeSVG value={invoice.solanaPayUrl} size={180} bgColor="white" fgColor="black" level="M" title="Solana Pay QR code" /> : <span className="qr-unavailable">Solana Pay request unavailable</span>}
                    <span>Solana Pay</span>
                </div>
                <div className="share-links">
                    <div className="output-row">
                        <span>Checkout link</span>
                        <code>{fullCheckout}</code>
                        <CopyButton value={fullCheckout} compact />
                    </div>
                    <div className="output-row">
                        <span>Blink URL</span>
                        <code>{invoice.blinkUrl || "Not available from the API"}</code>
                        {invoice.blinkUrl && <CopyButton value={invoice.blinkUrl} compact />}
                    </div>
                    <div className="output-row">
                        <span>QR text alternative</span>
                        <code>{invoice.solanaPayUrl || "Not available from the API"}</code>
                        {invoice.solanaPayUrl && <CopyButton value={invoice.solanaPayUrl} compact />}
                    </div>
                </div>
            </div>
            <div className="ticket__tear" />
            <div className="button-row">
                <Link className="button button--metallic button--md share-action" href={invoice.checkoutUrl} aria-label="Open checkout" title="Open checkout">
                    <IconArrowRight size={17} />
                    <span className="share-action-label">Open checkout</span>
                </Link>
                <Button className="share-action" onClick={share} icon={<IconShare size={17} />} aria-label="Share checkout" title="Share checkout">
                    <span className="share-action-label">Share checkout</span>
                </Button>
                <Button className="share-action" variant="secondary" onClick={onReset} icon={<IconPlus size={17} />} aria-label="Create another invoice" title="Create another invoice">
                    <span className="share-action-label">Create another</span>
                </Button>
            </div>
            {shareMessage && (
                <p className="share-feedback" role="status">
                    {shareMessage}
                </p>
            )}
            <div className="success-disclosure">
                <NetworkDisclosure network={invoice.network} />
            </div>
        </Card>
    );
}
