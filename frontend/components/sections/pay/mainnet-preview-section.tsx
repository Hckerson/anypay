"use client";

import { useId, useState } from "react";
import { Address } from "@/components/common/address";
import { Amount } from "@/components/common/amount";
import { CoinGeckoAttribution } from "@/components/common/coin-gecko-attribution";
import { NetworkChip } from "@/components/common/network-chip";
import { PreviewAddressForm } from "@/components/features/pay/preview-address-form";
import { PreviewTokenTable } from "@/components/features/pay/preview-token-table";
import { RetryNotice } from "@/components/features/pay/retry-notice";
import { TokenOptionSkeleton } from "@/components/features/pay/token-option-skeleton";
import { Badge } from "@/components/ui/badge";
import { usePreviewScan } from "@/lib/hooks/use-preview-scan";
import { payErrorOf } from "@/lib/pay/errors";
import { PICKER_COPY, PREVIEW_COPY } from "@/lib/pay/picker-constants";
import { microToCents } from "@/lib/pay/picker";

const SKELETON_ROWS = 4;

export function MainnetPreviewSection() {
    const titleId = useId();
    const [address, setAddress] = useState<string | null>(null);
    const scan = usePreviewScan(address);

    return (
        <section
            aria-labelledby={titleId}
            aria-busy={scan.isFetching || undefined}
            className="flex flex-col gap-(--gaps-lg)"
        >
            <header className="flex flex-col gap-(--gaps-xs)">
                <div className="flex flex-wrap items-center gap-(--gaps-sm)">
                    <h2 id={titleId} className="font-display text-h4 text-text">
                        {PREVIEW_COPY.title}
                    </h2>
                    <NetworkChip network="MAINNET" />
                    <Badge variant="outline" size="sm">
                        {PREVIEW_COPY.readOnly}
                    </Badge>
                </div>
                <p className="text-text-secondary max-w-prose text-sm">
                    {PREVIEW_COPY.body}
                </p>
            </header>
            <PreviewAddressForm
                pending={scan.isFetching}
                onSubmit={setAddress}
            />
            {!address ? null : scan.isPending ? (
                <>
                    <span className="sr-only">{PICKER_COPY.loading}</span>
                    <TokenOptionSkeleton rows={SKELETON_ROWS} />
                </>
            ) : scan.isError ? (
                <RetryNotice
                    tone="error"
                    title={payErrorOf(scan.error).message || PREVIEW_COPY.error}
                    retryLabel={PICKER_COPY.retry}
                    retrying={scan.isFetching}
                    onRetry={() => void scan.refetch()}
                />
            ) : scan.data.tokens.length === 0 ? (
                <p className="text-text text-sm">{PREVIEW_COPY.empty}</p>
            ) : (
                <div className="flex flex-col gap-(--gaps-md)">
                    <div className="flex flex-wrap items-baseline justify-between gap-(--gaps-sm)">
                        <Address value={scan.data.address} copy />
                        <span className="flex items-baseline gap-(--gaps-sm)">
                            <span className="text-caption text-text-secondary">
                                {PREVIEW_COPY.total}
                            </span>
                            <Amount
                                value={microToCents(
                                    scan.data.totalValueUsdMicro,
                                )}
                                kind="fiat"
                                currency="USD"
                                size="lg"
                            />
                        </span>
                    </div>
                    <PreviewTokenTable
                        key={scan.data.address}
                        tokens={scan.data.tokens}
                    />
                    {scan.data.excluded.length ? (
                        <p className="text-caption text-text-secondary">
                            {PREVIEW_COPY.unpricedCount(
                                scan.data.excluded.length,
                            )}
                        </p>
                    ) : null}
                </div>
            )}
            <CoinGeckoAttribution />
        </section>
    );
}
