"use client";

import { ArrowUpRightIcon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DialogDescription, DialogHeader, DialogPanel, DialogTitle } from "@/components/ui/dialog";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { useCoarsePointer } from "@/lib/hooks/use-coarse-pointer";
import { usePageUrl } from "@/lib/hooks/use-page-url";
import { HANDOFF_STORES } from "@/lib/pay/handoff";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { WALLET_DIALOG_PANEL, WALLET_EMPTY, WALLET_EMPTY_ACTIONS, WALLET_EMPTY_HINT, WALLET_EMPTY_ICON, WALLET_EMPTY_TITLE, WALLET_TITLE } from "@/lib/ui/wallet-connect";
import { PREFERRED_WALLETS, WALLET_COPY } from "@/lib/wallet/constants";
import { browseUrl } from "@/lib/wallet/links";

const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;

const LINK_ICON = <HugeiconsIcon icon={ArrowUpRightIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />;

export function WalletNone() {
    const coarse = useCoarsePointer();
    const page = usePageUrl();
    const openLinks = page ? PREFERRED_WALLETS.map((name) => ({ label: WALLET_COPY.openIn(name), href: browseUrl(name, page.href, page.origin) })) : [];

    return (
        <>
            <DialogHeader>
                <DialogTitle className={WALLET_TITLE}>{WALLET_COPY.title}</DialogTitle>
                <DialogDescription>{WALLET_COPY.description}</DialogDescription>
            </DialogHeader>
            <DialogPanel className={WALLET_DIALOG_PANEL}>
                <div className={WALLET_EMPTY}>
                    <span className={WALLET_EMPTY_ICON}>
                        <HugeiconsIcon icon={Wallet01Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />
                    </span>
                    <p className={WALLET_EMPTY_TITLE}>{WALLET_COPY.noneTitle}</p>
                    <p className={WALLET_EMPTY_HINT}>{coarse ? WALLET_COPY.noneMobile : WALLET_COPY.noneDesktop}</p>
                    <div className={WALLET_EMPTY_ACTIONS}>
                        {coarse
                            ? openLinks.map((link) => (
                                  <NdekoButton key={link.href} render={<a href={link.href} />} nativeButton={false}>
                                      {link.label}
                                      {LINK_ICON}
                                  </NdekoButton>
                              ))
                            : HANDOFF_STORES.map((store) => (
                                  <NdekoButton key={store.href} variant="outline" render={<a href={store.href} {...EXTERNAL} />} nativeButton={false}>
                                      {store.label}
                                      {LINK_ICON}
                                  </NdekoButton>
                              ))}
                        {coarse ? null : (
                            <NdekoButton variant="ghost" onClick={() => window.location.reload()}>
                                {WALLET_COPY.reload}
                            </NdekoButton>
                        )}
                    </div>
                </div>
            </DialogPanel>
        </>
    );
}
