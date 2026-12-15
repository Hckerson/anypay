import { useEffect, useRef } from "react";
import { announce } from "@/lib/announce";
import { COPY_FAILED } from "@/lib/constants";
import { usePreviewAddress } from "@/lib/hooks/use-preview-address";
import { usePreviewScan } from "@/lib/hooks/use-preview-scan";
import { useRecentAddresses } from "@/lib/hooks/use-recent-addresses";
import { useWalletActivity } from "@/lib/hooks/use-wallet-activity";
import { payErrorOf } from "@/lib/pay/errors";
import { focusPlanTrial, previewShareUrl } from "@/lib/preview/actions";
import { DASH_COPY, WALLET_COPY } from "@/lib/preview/copy";
import { rememberAddress } from "@/lib/preview/recent-store";
import { HOME_ROUTE } from "@/lib/constants";
import type { PreviewAction, PreviewSeed } from "@/lib/types/preview";

export const usePreviewView = (initial: string | null, seed: PreviewSeed | null, navigate: (href: string) => void) => {
    const { address, invalidParam, open } = usePreviewAddress(initial);
    const scan = usePreviewScan(address, seed);
    const activity = useWalletActivity(scan.data ? address : null, seed);
    const recent = useRecentAddresses();
    const announced = useRef<string | null>(null);

    useEffect(() => {
        if (!scan.data || announced.current === scan.data.address) return;
        announced.current = scan.data.address;
        rememberAddress(scan.data.address);
        announce(WALLET_COPY.found(scan.data.tokens.length));
    }, [scan.data]);

    const copy = async () => {
        if (!address) return;
        try {
            await navigator.clipboard.writeText(address);
            announce(WALLET_COPY.copied);
        } catch {
            announce(COPY_FAILED, "assertive");
        }
    };

    const share = async () => {
        if (!address) return;
        try {
            await navigator.clipboard.writeText(previewShareUrl(window.location.origin, address));
            announce(DASH_COPY.shareCopied);
        } catch {
            announce(DASH_COPY.shareFailed, "assertive");
        }
    };

    const onAction = (action: PreviewAction) => {
        if (action === "copy") return void copy();
        if (action === "invoice") return navigate(HOME_ROUTE);
        if (action === "payBill") focusPlanTrial();
    };

    const failure = scan.isError ? payErrorOf(scan.error) : null;
    return {
        address,
        invalidParam,
        open,
        scan,
        activity: {
            data: activity.data,
            pending: activity.isPending,
            failed: activity.isError,
            retry: () => void activity.refetch(),
        },
        recent,
        copy: () => void copy(),
        share: () => void share(),
        onAction,
        rateLimited: failure?.code === "RATE_LIMITED",
    };
};
