"use client";

import { useRouter } from "next/navigation";
import { PreviewDashboard } from "@/components/sections/preview-dashboard";
import { PreviewPlanTrial } from "@/components/sections/preview-plan-trial";
import { PreviewScanState } from "@/components/sections/preview-scan-state";
import { PreviewWalletCard } from "@/components/sections/preview-wallet-card";
import { usePreviewView } from "@/lib/hooks/use-preview-view";
import { PREVIEW_COPY } from "@/lib/pay/picker-constants";
import { microToNumber } from "@/lib/preview/format";
import { dayChange, toRows } from "@/lib/preview/portfolio";
import type { PreviewSeed } from "@/lib/types/preview";

type PreviewViewProps = { initialAddress: string | null; seed: PreviewSeed | null; title: string; signedIn: boolean };

export function PreviewView({ initialAddress, seed, title, signedIn }: PreviewViewProps) {
    const router = useRouter();
    const view = usePreviewView(initialAddress, seed, (href) => router.push(href));
    const data = view.scan.data;
    const total = data ? microToNumber(data.totalValueUsdMicro) : 0;
    const day = data ? dayChange(toRows(data, () => undefined)).pl : null;
    return (
        <div className="flex flex-col gap-(--margins-section-sm)">
            <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-(--gaps-xl) md:grid-cols-[minmax(0,1fr)_auto] lg:gap-(--margins-section-md)">
                <div className="flex max-w-prose flex-col gap-(--gaps-md)">
                    <p className="m-0 w-fit rounded-full border border-border bg-card px-2.5 py-0.5 text-caption font-medium tracking-wide text-text-secondary uppercase">{PREVIEW_COPY.readOnly}</p>
                    <h1 className="m-0 text-display text-balance">{title}</h1>
                    <p className="m-0 max-w-[46ch] text-lg text-pretty text-text-secondary">{PREVIEW_COPY.body}</p>
                </div>
                <PreviewWalletCard
                    address={view.address}
                    total={total}
                    dayPl={day}
                    busy={view.scan.isFetching}
                    guest={!signedIn}
                    recent={view.recent}
                    onOpen={view.open}
                    onAction={view.onAction}
                />
            </div>
            {view.invalidParam ? <PreviewScanState state="invalid" address={null} /> : null}
            {view.address && view.scan.isPending ? <PreviewScanState state="scanning" address={view.address} /> : null}
            {view.scan.isError ? (
                <PreviewScanState state="error" address={view.address} rateLimited={view.rateLimited} onRetry={() => void view.scan.refetch()} />
            ) : null}
            {data && data.tokens.length === 0 ? <PreviewScanState state="empty" address={view.address} /> : null}
            {data && data.tokens.length > 0 ? <PreviewDashboard scan={data} activity={view.activity} seed={seed} guest={!signedIn} onShare={view.share} /> : null}
            <PreviewPlanTrial address={data ? view.address : null} fxSeed={seed?.fx ?? null} />
        </div>
    );
}
