"use client";

import { Download04Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    DialogDescription,
    DialogHeader,
    DialogPanel,
    DialogTitle,
} from "@/components/ui/dialog";
import { buttonVariants } from "@/components/ui/button-variants";
import { ICON_STROKE_WIDTH, NEW_TAB_HINT } from "@/lib/constants";
import { useCoarsePointer } from "@/lib/hooks/use-coarse-pointer";
import {
    PREFERRED_WALLETS,
    WALLET_COPY,
    WALLET_LINKS,
} from "@/lib/wallet/constants";
import { browseUrl } from "@/lib/wallet/links";
import { cn } from "@/lib/utils/cn";

export function WalletGet() {
    const coarse = useCoarsePointer();

    return (
        <>
            <DialogHeader>
                <DialogTitle>{WALLET_COPY.noneTitle}</DialogTitle>
                <DialogDescription>
                    {coarse ? WALLET_COPY.noneMobile : WALLET_COPY.noneDesktop}
                </DialogDescription>
            </DialogHeader>
            <DialogPanel>
                <ul className="flex flex-col gap-sm">
                    {PREFERRED_WALLETS.map((wallet) => (
                        <li key={wallet}>
                            <a
                                href={
                                    coarse
                                        ? browseUrl(
                                              wallet,
                                              location.href,
                                              location.origin,
                                          )
                                        : WALLET_LINKS[wallet].download
                                }
                                target={coarse ? undefined : "_blank"}
                                rel="noopener noreferrer"
                                className={cn(
                                    buttonVariants({
                                        emphasis: "outline",
                                        tone: "neutral",
                                        size: "lg",
                                        iconStart: true,
                                    }),
                                    "w-full justify-start",
                                )}
                            >
                                <HugeiconsIcon
                                    aria-hidden
                                    icon={coarse ? SmartPhone01Icon : Download04Icon}
                                    strokeWidth={ICON_STROKE_WIDTH}
                                />
                                {coarse
                                    ? WALLET_COPY.openIn(wallet)
                                    : WALLET_COPY.get(wallet)}
                                {coarse ? null : (
                                    <span className="sr-only"> {NEW_TAB_HINT}</span>
                                )}
                            </a>
                        </li>
                    ))}
                </ul>
            </DialogPanel>
        </>
    );
}
