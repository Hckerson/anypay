"use client";

import { Alert02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { WalletName } from "@solana/wallet-adapter-base";
import { useId } from "react";
import { TokenLogo } from "@/components/common/token-logo";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import type { WalletOption } from "@/lib/hooks/use-wallet-connect";
import { WALLET_COPY } from "@/lib/wallet/constants";
import type { WalletErrorKind } from "@/lib/wallet/errors";
import { cn } from "@/lib/utils/cn";

type WalletRowProps = {
    option: WalletOption;
    busy: boolean;
    blocked: boolean;
    error: WalletErrorKind | null;
    onSelect: (name: WalletName) => void;
};

export function WalletRow({
    option,
    busy,
    blocked,
    error,
    onSelect,
}: WalletRowProps) {
    const errorId = useId();
    const showError = error && !busy;

    return (
        <li className="flex flex-col gap-xs">
            <Button
                emphasis="outline"
                tone="neutral"
                size="lg"
                aria-busy={busy || undefined}
                aria-describedby={showError ? errorId : undefined}
                disabled={blocked}
                onClick={() => onSelect(option.name)}
                className={cn(
                    "w-full justify-start",
                    showError &&
                        "text-error [--btn-border:var(--colors-error)] [--btn-bg:var(--colors-error-light)]",
                )}
                iconStart={
                    <TokenLogo
                        src={option.icon}
                        symbol={option.name}
                        size="sm"
                        decorative
                    />
                }
                iconEnd={busy ? <Spinner size="sm" aria-hidden /> : undefined}
            >
                <span className="flex flex-col items-start">
                    <span>{option.name}</span>
                    {busy ? (
                        <span className="text-caption text-text-secondary">
                            {WALLET_COPY.connecting(option.name)}
                        </span>
                    ) : showError ? (
                        <span className="text-caption">{WALLET_COPY.retry}</span>
                    ) : null}
                </span>
            </Button>
            {showError ? (
                <p
                    id={errorId}
                    role="alert"
                    className="flex items-start gap-xs text-caption text-error"
                >
                    <HugeiconsIcon
                        aria-hidden
                        icon={Alert02Icon}
                        strokeWidth={ICON_STROKE_WIDTH}
                        className="size-icon-sm shrink-0"
                    />
                    {WALLET_COPY[error](option.name)}
                </p>
            ) : null}
        </li>
    );
}
