export const WALLET_TAB = {
    all: "all",
    detected: "detected",
    connected: "connected",
} as const;

export type WalletTab = (typeof WALLET_TAB)[keyof typeof WALLET_TAB];

export const WALLET_TABS: { id: WalletTab; label: string }[] = [
    { id: WALLET_TAB.all, label: "All" },
    { id: WALLET_TAB.detected, label: "Detected" },
    { id: WALLET_TAB.connected, label: "Connected" },
];

export const CONNECT_STATE = {
    idle: "idle",
    connecting: "connecting",
    connected: "connected",
    failed: "failed",
} as const;

export type ConnectState = (typeof CONNECT_STATE)[keyof typeof CONNECT_STATE];

export const WALLET_DIALOG_COPY = {
    tabsLabel: "Show wallets",
    searchLabel: "Search wallets",
    searchPlaceholder: "Search wallets",
    clearSearch: "Clear search",
    connectedNoun: (count: number) =>
        count === 1 ? "wallet connected" : "wallets connected",
    detected: "Installed in this browser",
    available: "Opens your wallet app",
    cardDescription: (name: string) =>
        `Pay this bill from ${name}. You approve each payment there.`,
    state: {
        idle: "Connect",
        connecting: "Connecting",
        connected: "Connected",
        failed: "Try again",
    } satisfies Record<ConnectState, string>,
    stateLabel: (label: string, name: string) => `${label}: ${name}`,
    disconnectLabel: (name: string) => `Disconnect ${name}`,
    nothingConnected: "Nothing connected yet",
    nothingConnectedHint:
        "Connect a wallet from the full list and it shows up here",
    browseAll: "Browse all",
    noMatch: (query: string) => `No wallet matches “${query}”`,
    searchHintAll: "Try the name of a wallet or a word from what it does",
    searchHintIn: (label: string) =>
        `Only ${label} wallets are searched here, clear the search or open All`,
    addressLabel: "Address",
} as const;

export const SIGN_IN_STATE = {
    idle: "idle",
    pending: "pending",
    rejected: "rejected",
    unsupported: "unsupported",
    expired: "expired",
    suspended: "suspended",
    throttled: "throttled",
    failed: "failed",
} as const;

export type WalletSignInState = (typeof SIGN_IN_STATE)[keyof typeof SIGN_IN_STATE];

export const WALLET_SIGN_IN_COPY = {
    pageTitle: "Sign in",
    heading: "Sign in with your wallet",
    line: "Connect a Solana wallet, then approve one message in it. No transaction, no fee.",
    open: "Sign in with a wallet",
    description: (name: string) =>
        `Approve the sign-in message in ${name}. It proves this wallet is yours and moves no funds.`,
    action: "Sign in with this wallet",
    retry: "Try again",
    pending: (name: string) => `Approve in ${name}`,
    message: {
        idle: () => "",
        pending: () => "",
        rejected: (name: string) =>
            `You didn't approve in ${name}. Try again when you're ready.`,
        unsupported: (name: string) =>
            `${name} can't sign messages. Switch to Phantom or Solflare to sign in.`,
        expired: () => "That sign-in took too long. Start again.",
        suspended: () => "This account is suspended. Contact support.",
        throttled: () => "Too many sign-in attempts. Wait a minute, then try again.",
        failed: () => "Sign-in didn't go through. Try again.",
    } satisfies Record<WalletSignInState, (name: string) => string>,
    signedIn: "Signed in",
} as const;
