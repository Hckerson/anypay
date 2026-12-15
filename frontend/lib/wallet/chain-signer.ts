import type { InvoiceResponseDto } from "@/lib/contract/schemas";
import type { ChainSigner, TransactionVersion } from "@/lib/pay/signing";
import { MAINNET_ONLY_SIGNERS, SOLANA_CHAINS } from "@/lib/wallet/constants";

type Network = InvoiceResponseDto["network"];

type StandardAccount = { address: string; chains: readonly string[] };

type SignInput = { account: StandardAccount; transaction: Uint8Array; chain: string };

type SignTransactionFeature = {
    supportedTransactionVersions: readonly TransactionVersion[];
    signTransaction: (...inputs: SignInput[]) => Promise<readonly { signedTransaction: Uint8Array }[]>;
};

type StandardWallet = {
    chains: readonly string[];
    accounts: readonly StandardAccount[];
    features: Readonly<Record<string, unknown>>;
};

const SIGN_TRANSACTION = "solana:signTransaction";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const standardOf = (adapter: unknown): StandardWallet | null => {
    if (!isRecord(adapter) || !isRecord(adapter.wallet)) return null;
    const wallet = adapter.wallet;
    return Array.isArray(wallet.accounts) && Array.isArray(wallet.chains) && isRecord(wallet.features) ? (wallet as StandardWallet) : null;
};

const featureOf = (wallet: StandardWallet): SignTransactionFeature | null => {
    const feature = wallet.features[SIGN_TRANSACTION];
    return isRecord(feature) && typeof feature.signTransaction === "function" && Array.isArray(feature.supportedTransactionVersions)
        ? (feature as SignTransactionFeature)
        : null;
};

export const chainIdOf = (network: Network, ...listed: (readonly string[])[]): string | null => {
    for (const chains of listed) {
        const found = SOLANA_CHAINS[network].find((id) => chains.includes(id));
        if (found) return found;
    }
    return null;
};

export const chainSignerOf = (adapter: unknown, address: string | null, network: Network): ChainSigner | null => {
    const wallet = standardOf(adapter);
    const feature = wallet ? featureOf(wallet) : null;
    const account = wallet?.accounts.find((entry) => entry.address === address);
    const chain = wallet && account ? chainIdOf(network, account.chains, wallet.chains) : null;
    if (!feature || !account || !chain) return null;
    return {
        versions: feature.supportedTransactionVersions,
        sign: async (transactions) =>
            (await feature.signTransaction(...transactions.map((transaction) => ({ account, transaction, chain })))).map((output) => output.signedTransaction),
    };
};

const DEVNET = "DEVNET";

export const needsDevnetHint = (network: Network, walletName: string | null, chain: ChainSigner | null): boolean =>
    network === DEVNET && walletName !== null && (chain === null || MAINNET_ONLY_SIGNERS.has(walletName));
