import {
    CONNECT_STATE,
    type ConnectState,
    WALLET_DIALOG_COPY,
    WALLET_TAB,
    WALLET_TABS,
    type WalletTab,
} from "@/lib/wallet/connect-copy";
import { WALLET_COPY } from "@/lib/wallet/constants";
import type { WalletErrorKind } from "@/lib/wallet/errors";

export type WalletChoice = { name: string; icon: string; detected: boolean };

export type WalletStatus = {
    pending: string | null;
    connectedName: string | null;
    errorFor: (name: string) => WalletErrorKind | null;
};

export const isWalletTab = (value: unknown): value is WalletTab =>
    WALLET_TABS.some((tab) => tab.id === value);

export const categoryOf = (choice: WalletChoice): string =>
    choice.detected ? WALLET_DIALOG_COPY.detected : WALLET_DIALOG_COPY.available;

export const matchesQuery = (choice: WalletChoice, query: string): boolean => {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    const haystack = `${choice.name} ${WALLET_DIALOG_COPY.cardDescription(choice.name)} ${categoryOf(choice)}`;
    return haystack.toLowerCase().includes(needle);
};

export const matchesTab = (
    choice: WalletChoice,
    tab: WalletTab,
    connectedName: string | null,
): boolean => {
    if (tab === WALLET_TAB.connected) return choice.name === connectedName;
    if (tab === WALLET_TAB.detected) return choice.detected;
    return true;
};

export const connectStateOf = (
    name: string,
    { pending, connectedName, errorFor }: WalletStatus,
): ConnectState => {
    if (pending === name) return CONNECT_STATE.connecting;
    if (connectedName === name) return CONNECT_STATE.connected;
    if (errorFor(name)) return CONNECT_STATE.failed;
    return CONNECT_STATE.idle;
};

export const errorMessageOf = (kind: WalletErrorKind, name: string): string =>
    WALLET_COPY[kind](name);

export const searchHintOf = (tab: WalletTab): string => {
    if (tab === WALLET_TAB.all) return WALLET_DIALOG_COPY.searchHintAll;
    const label = WALLET_TABS.find((option) => option.id === tab)?.label ?? tab;
    return WALLET_DIALOG_COPY.searchHintIn(label.toLowerCase());
};
