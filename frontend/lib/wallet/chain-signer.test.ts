import { describe, expect, it, vi } from "vitest";
import { Keypair, SystemProgram, Transaction, TransactionMessage, VersionedTransaction } from "@solana/web3.js";
import { FEE_PAYER_CHANGED } from "@/lib/pay/constants";
import { decodeTransaction, signAll, toBase64, type AnyTransaction, type ChainSigner } from "@/lib/pay/signing";
import { chainIdOf, chainSignerOf, needsDevnetHint } from "./chain-signer";

const relayer = Keypair.generate();
const owner = Keypair.generate();
const blockhash = Keypair.generate().publicKey.toBase58();
const transfer = () => SystemProgram.transfer({ fromPubkey: owner.publicKey, toPubkey: Keypair.generate().publicKey, lamports: 1 });

const legacy = () =>
    toBase64(new Transaction({ feePayer: relayer.publicKey, recentBlockhash: blockhash }).add(transfer()).serialize({ requireAllSignatures: false, verifySignatures: false }));

const versioned = () =>
    toBase64(new VersionedTransaction(new TransactionMessage({ payerKey: relayer.publicKey, recentBlockhash: blockhash, instructions: [transfer()] }).compileToV0Message()).serialize());

const ownerSigns = (bytes: Uint8Array): Uint8Array => {
    const transaction = decodeTransaction(toBase64(bytes));
    if (transaction instanceof VersionedTransaction) {
        transaction.sign([owner]);
        return transaction.serialize();
    }
    transaction.partialSign(owner);
    return transaction.serialize({ requireAllSignatures: false });
};

const MM_DEVNET = "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1";

const walletWith = (chains: string[], signTransaction = vi.fn(async (...inputs: { transaction: Uint8Array; chain: string }[]) => inputs.map((input) => ({ signedTransaction: ownerSigns(input.transaction) })))) => ({
    adapter: {
        wallet: {
            chains,
            accounts: [{ address: owner.publicKey.toBase58(), chains }],
            features: { "solana:signTransaction": { supportedTransactionVersions: ["legacy", 0], signTransaction } },
        },
    },
    signTransaction,
});

describe("chain signer", () => {
    it("uses whichever devnet ID the wallet lists, short name or genesis hash", () => {
        expect(chainIdOf("DEVNET", ["solana:devnet"])).toBe("solana:devnet");
        expect(chainIdOf("DEVNET", ["solana:mainnet"], [MM_DEVNET])).toBe(MM_DEVNET);
        expect(chainIdOf("MAINNET", ["solana:devnet"])).toBeNull();
    });

    it("signs every transaction in one approval, on the bill's network", async () => {
        const { adapter, signTransaction } = walletWith([MM_DEVNET]);
        const chain = chainSignerOf(adapter, owner.publicKey.toBase58(), "DEVNET");

        const signed = await signAll({ chain }, [legacy(), versioned()]);

        expect(signTransaction).toHaveBeenCalledTimes(1);
        expect(signTransaction.mock.calls[0]).toHaveLength(2);
        expect(signTransaction.mock.calls[0].every((input) => input.chain === MM_DEVNET)).toBe(true);
        expect(signed).toHaveLength(2);
    });

    it("hands back to the adapter when the wallet lists no chain for the network", () => {
        const { adapter } = walletWith(["solana:mainnet"]);
        expect(chainSignerOf(adapter, owner.publicKey.toBase58(), "DEVNET")).toBeNull();
        expect(chainSignerOf({}, owner.publicKey.toBase58(), "DEVNET")).toBeNull();
        expect(chainSignerOf(adapter, Keypair.generate().publicKey.toBase58(), "MAINNET")).toBeNull();
    });

    it("falls back to the adapter for a version the wallet can't sign", async () => {
        const chain: ChainSigner = { versions: ["legacy"], sign: vi.fn() };
        const approvals = vi.fn();
        const signAllTransactions = async <T extends AnyTransaction>(txs: T[]) => {
            approvals();
            return txs;
        };

        await signAll({ chain, signAllTransactions }, [versioned()]);

        expect(chain.sign).not.toHaveBeenCalled();
        expect(approvals).toHaveBeenCalledTimes(1);
    });

    it("still refuses a wallet that changed the fee payer", async () => {
        const chain: ChainSigner = {
            versions: ["legacy"],
            sign: async (txs) =>
                txs.map(() =>
                    new Transaction({ feePayer: owner.publicKey, recentBlockhash: blockhash }).add(transfer()).serialize({ requireAllSignatures: false, verifySignatures: false }),
                ),
        };
        await expect(signAll({ chain }, [legacy()])).rejects.toThrow(FEE_PAYER_CHANGED);
    });

    it("hints on a devnet bill when the wallet can't be told the network or only signs on mainnet", () => {
        const chain: ChainSigner = { versions: ["legacy"], sign: vi.fn() };
        expect(needsDevnetHint("DEVNET", "Backpack", null)).toBe(true);
        expect(needsDevnetHint("DEVNET", "MetaMask", chain)).toBe(true);
        expect(needsDevnetHint("DEVNET", "Phantom", chain)).toBe(false);
        expect(needsDevnetHint("DEVNET", null, null)).toBe(false);
        expect(needsDevnetHint("MAINNET", "MetaMask", chain)).toBe(false);
    });
});
