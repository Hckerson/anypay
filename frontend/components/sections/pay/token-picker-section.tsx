"use client";

import { useEffect } from "react";
import { CoinGeckoAttribution } from "@/components/common/coin-gecko-attribution";
import { NetworkChip } from "@/components/common/network-chip";
import { ExcludedTokenList } from "@/components/features/pay/excluded-token-list";
import { RetryNotice } from "@/components/features/pay/retry-notice";
import { SkippedTokenList } from "@/components/features/pay/skipped-token-list";
import { TokenOptionList } from "@/components/features/pay/token-option-list";
import { TokenOptionSkeleton } from "@/components/features/pay/token-option-skeleton";
import { announce } from "@/lib/announce";
import { usePlan } from "@/lib/hooks/use-plan";
import { useScan } from "@/lib/hooks/use-scan";
import { payErrorOf } from "@/lib/pay/errors";
import { PICKER_COPY, PICKER_TITLE_ID } from "@/lib/pay/picker-constants";
import { needsPlan } from "@/lib/pay/picker";
import type { Network } from "@/lib/wallet/config";

type TokenPickerSectionProps = {
    id: string;
    owner: string | null;
    network: Network;
    selectedMint: string | null;
    onSelect: (mint: string) => void;
    sponsored: boolean;
};

const SKELETON_ROWS = 3;

export function TokenPickerSection({
    id,
    owner,
    network,
    selectedMint,
    onSelect,
    sponsored,
}: TokenPickerSectionProps) {
    const titleId = PICKER_TITLE_ID;
    const scan = useScan(id, owner);
    const options = scan.data?.options ?? [];
    const excluded = scan.data?.excluded ?? [];
    const showPlan = needsPlan(options);
    const plan = usePlan(id, owner, sponsored, showPlan);
    const unpriced =
        excluded.length > 0 &&
        excluded.every((token) => token.reason === "NO_PRICE");

    useEffect(() => {
        if (scan.data) announce(PICKER_COPY.found(scan.data.options.length));
    }, [scan.data]);

    return (
        <section
            aria-labelledby={titleId}
            aria-busy={scan.isFetching || undefined}
            className="max-lg:pb-pay-bar flex flex-col gap-(--gaps-lg)"
        >
            <header className="flex flex-wrap items-center justify-between gap-(--gaps-sm)">
                <h2
                    id={titleId}
                    tabIndex={-1}
                    className="font-display text-h4 text-text"
                >
                    {PICKER_COPY.title}
                </h2>
                <NetworkChip network={network} />
            </header>
            {!owner ? (
                <p className="text-text-secondary text-sm">
                    {PICKER_COPY.connect}
                </p>
            ) : scan.isPending ? (
                <>
                    <span className="sr-only">{PICKER_COPY.loading}</span>
                    <TokenOptionSkeleton rows={SKELETON_ROWS} />
                </>
            ) : scan.isError ? (
                <RetryNotice
                    tone="error"
                    title={payErrorOf(scan.error).message || PICKER_COPY.error}
                    retryLabel={PICKER_COPY.retry}
                    retrying={scan.isFetching}
                    onRetry={() => void scan.refetch()}
                />
            ) : options.length === 0 && unpriced ? (
                <RetryNotice
                    tone="warning"
                    title={PICKER_COPY.unpriced}
                    retryLabel={PICKER_COPY.retry}
                    retrying={scan.isFetching}
                    onRetry={() => void scan.refetch()}
                />
            ) : options.length === 0 ? (
                <div className="flex flex-col gap-(--gaps-xs)">
                    <p className="text-text text-sm">{PICKER_COPY.empty}</p>
                    <p className="text-caption text-text-secondary">
                        {PICKER_COPY.emptyHint}
                    </p>
                </div>
            ) : (
                <TokenOptionList
                    options={options}
                    suggestedIndex={scan.data.suggestedIndex}
                    value={selectedMint}
                    onValueChange={onSelect}
                    labelledBy={titleId}
                    showPlan={showPlan}
                    plan={plan.data}
                    planPending={plan.isPending}
                />
            )}
            {showPlan && plan.data ? (
                <SkippedTokenList tokens={plan.data.skipped} />
            ) : null}
            <ExcludedTokenList tokens={excluded} />
            <CoinGeckoAttribution />
        </section>
    );
}
