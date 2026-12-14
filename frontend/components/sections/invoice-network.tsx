"use client";

import { useId } from "react";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import type { HealthResponseDto } from "@/lib/contract/schemas";
import { NETWORK_LABELS } from "@/lib/constants";
import { INVOICE_COPY } from "@/lib/invoice/constants";
import type { Network } from "@/lib/wallet/config";

type InvoiceNetworkProps = {
    health: HealthResponseDto | null;
    closed: boolean;
    value: Network;
    onChange: (network: Network) => void;
};

export function InvoiceNetwork({ health, closed, value, onChange }: InvoiceNetworkProps) {
    const labelId = useId();
    const reasonId = useId();
    const open = Boolean(health?.liveEnabled) && !closed;
    return (
        <div className="flex flex-col gap-(--gaps-xs)">
            <span id={labelId} className="text-label text-text">{INVOICE_COPY.network}</span>
            {open ? (
                <SegmentedControl<Network> aria-labelledby={labelId} value={value} onValueChange={onChange} className="w-fit">
                    <SegmentedControlItem<Network> value="DEVNET">{NETWORK_LABELS.DEVNET}</SegmentedControlItem>
                    <SegmentedControlItem<Network> value="MAINNET">{NETWORK_LABELS.MAINNET}</SegmentedControlItem>
                </SegmentedControl>
            ) : (
                <p aria-labelledby={labelId} aria-describedby={reasonId} className="flex flex-col gap-0.5">
                    <span className="text-base text-text">{NETWORK_LABELS.DEVNET}</span>
                    <span id={reasonId} className="text-sm text-text-secondary">{INVOICE_COPY.mainnetClosed}</span>
                </p>
            )}
        </div>
    );
}
