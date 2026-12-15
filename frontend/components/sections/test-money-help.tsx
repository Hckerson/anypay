"use client";

import { ArrowUpRight01Icon, Refresh01Icon, TestTube01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CopyButton } from "@/components/features/copy-button";
import {
    EmptyState,
    EmptyStateContent,
    EmptyStateDescription,
    EmptyStateHeader,
    EmptyStateActions,
    EmptyStateMedia,
    EmptyStateNote,
    EmptyStateTitle,
} from "@/components/patterns/empty-state";
import { EmptyStateAction } from "@/components/patterns/empty-state-action";
import { ADDRESS_COPIED, NEW_TAB_HINT } from "@/lib/constants";
import { PAY_COPY } from "@/lib/pay/pay-copy";
import { DEVNET_FAUCETS } from "@/lib/wallet/constants";
import { TEST_MONEY_COPY } from "@/lib/wallet/test-money-copy";

type TestMoneyHelpProps = {
    onCheckAgain: () => void;
    address?: string | null;
    className?: string;
};

export function TestMoneyHelp({ onCheckAgain, address, className }: TestMoneyHelpProps) {
    return (
        <EmptyState variant="card" className={className}>
            <EmptyStateMedia>
                <HugeiconsIcon icon={TestTube01Icon} aria-hidden />
            </EmptyStateMedia>
            <EmptyStateContent>
                <EmptyStateHeader>
                    <EmptyStateTitle>{TEST_MONEY_COPY.title}</EmptyStateTitle>
                    <EmptyStateDescription>{TEST_MONEY_COPY.body}</EmptyStateDescription>
                </EmptyStateHeader>
                <EmptyStateActions>
                    {DEVNET_FAUCETS.map((faucet) => (
                        <EmptyStateAction key={faucet.url} emphasis="secondary" href={faucet.url} target="_blank" rel="noopener noreferrer">
                            {faucet.label}
                            <HugeiconsIcon icon={ArrowUpRight01Icon} aria-hidden />
                            <span className="sr-only">{` ${NEW_TAB_HINT}`}</span>
                        </EmptyStateAction>
                    ))}
                    {address ? <CopyButton value={address} label={PAY_COPY.copyMyWallet} copiedLabel={ADDRESS_COPIED} /> : null}
                    <EmptyStateAction emphasis="primary" onClick={onCheckAgain}>
                        <HugeiconsIcon icon={Refresh01Icon} aria-hidden />
                        {TEST_MONEY_COPY.checkAgain}
                    </EmptyStateAction>
                </EmptyStateActions>
                <EmptyStateNote>{TEST_MONEY_COPY.note}</EmptyStateNote>
            </EmptyStateContent>
        </EmptyState>
    );
}
