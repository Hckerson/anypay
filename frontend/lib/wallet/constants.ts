export const PREFERRED_WALLETS = ["Phantom", "Solflare"] as const;

export type PreferredWallet = (typeof PREFERRED_WALLETS)[number];

export const WALLET_LINKS: Record<
    PreferredWallet,
    { download: string; browse: string }
> = {
    Phantom: {
        download: "https://phantom.com/download",
        browse: "https://phantom.com/ul/browse/",
    },
    Solflare: {
        download: "https://solflare.com/download",
        browse: "https://solflare.com/ul/v1/browse/",
    },
};

export const COARSE_POINTER_QUERY = "(pointer: coarse)";

export const WALLET_VIEW = {
    choose: "choose",
    none: "none",
    account: "account",
} as const;

export type WalletView = (typeof WALLET_VIEW)[keyof typeof WALLET_VIEW];

export const WALLET_TRIGGER = {
    idle: "idle",
    restoring: "restoring",
    connected: "connected",
} as const;

export type WalletTrigger =
    (typeof WALLET_TRIGGER)[keyof typeof WALLET_TRIGGER];

export const WALLET_COPY = {
    trigger: "Connect wallet",
    reconnecting: "Reconnecting…",
    title: "Connect a wallet",
    description:
        "Pick the wallet you'll pay from. You approve each payment in it.",
    connecting: (name: string) => `Approve in ${name}`,
    retry: "Try again",
    noneTitle: "No Solana wallet found",
    noneDesktop:
        "Add Phantom or Solflare to this browser, then reload this page.",
    noneMobile: "Open this bill inside your wallet app to pay.",
    get: (name: string) => `Get ${name}`,
    openIn: (name: string) => `Open in ${name}`,
    reload: "Reload page",
    rejected: (name: string) =>
        `You didn't approve in ${name}. Try again when you're ready.`,
    notReady: (name: string) =>
        `${name} isn't ready. Unlock it, or reload this page.`,
    failed: (name: string) =>
        `${name} couldn't connect. Try again or pick another wallet.`,
    accountTitle: "Your wallet",
    connectedWith: (name: string) => `Connected with ${name}`,
    switchWallet: "Switch wallet",
    disconnect: "Disconnect",
    walletLabel: (name: string) => `Wallet: ${name}`,
    announceConnected: (name: string) => `${name} connected`,
    announceDisconnected: "Wallet disconnected",
} as const;

export const DEVNET_FAUCETS = [
    {
        token: "SOL",
        label: "Solana devnet faucet",
        url: "https://faucet.solana.com",
    },
    {
        token: "USDC",
        label: "Circle USDC faucet (choose Solana Devnet)",
        url: "https://faucet.circle.com",
    },
] as const;

export const SOLANA_CHAINS = {
    DEVNET: ["solana:devnet", "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1"],
    MAINNET: ["solana:mainnet", "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp"],
} as const;

export const MAINNET_ONLY_SIGNERS: ReadonlySet<string> = new Set(["MetaMask"]);
