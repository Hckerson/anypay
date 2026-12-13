import { BlocksIcon, Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { WALLET_EMPTY, WALLET_EMPTY_HINT, WALLET_EMPTY_ICON, WALLET_EMPTY_TITLE } from "@/lib/ui/wallet-connect";
import { searchHintOf } from "@/lib/wallet/connect";
import { WALLET_DIALOG_COPY, WALLET_TAB, type WalletTab } from "@/lib/wallet/connect-copy";

type WalletConnectEmptyProps = {
    tab: WalletTab;
    query: string;
    onClearSearch: () => void;
    onBrowseAll: () => void;
};

export function WalletConnectEmpty({ tab, query, onClearSearch, onBrowseAll }: WalletConnectEmptyProps) {
    const trimmed = query.trim();

    if (!trimmed && tab === WALLET_TAB.connected) {
        return (
            <div className={WALLET_EMPTY}>
                <span className={WALLET_EMPTY_ICON}>
                    <HugeiconsIcon icon={BlocksIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />
                </span>
                <p className={WALLET_EMPTY_TITLE}>{WALLET_DIALOG_COPY.nothingConnected}</p>
                <p className={WALLET_EMPTY_HINT}>{WALLET_DIALOG_COPY.nothingConnectedHint}</p>
                <NdekoButton variant="outline" onClick={onBrowseAll} className="mt-4">
                    {WALLET_DIALOG_COPY.browseAll}
                </NdekoButton>
            </div>
        );
    }

    return (
        <div className={WALLET_EMPTY}>
            <span className={WALLET_EMPTY_ICON}>
                <HugeiconsIcon icon={Search01Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />
            </span>
            <p className={WALLET_EMPTY_TITLE}>{WALLET_DIALOG_COPY.noMatch(trimmed)}</p>
            <p className={WALLET_EMPTY_HINT}>{searchHintOf(tab)}</p>
            <NdekoButton variant="outline" onClick={onClearSearch} className="mt-4">
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />
                {WALLET_DIALOG_COPY.clearSearch}
            </NdekoButton>
        </div>
    );
}
