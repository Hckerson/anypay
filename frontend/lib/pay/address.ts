import { PublicKey } from "@solana/web3.js";

export const isSolanaAddress = (value: string): boolean => {
    try {
        return new PublicKey(value.trim()).toBase58() === value.trim();
    } catch {
        return false;
    }
};
