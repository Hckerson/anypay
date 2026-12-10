import { Injectable } from '@nestjs/common';
import {
    NATIVE_MINT,
    TOKEN_PROGRAM_ID,
    TokenAccountNotFoundError,
    getAccount,
    getAssociatedTokenAddressSync,
} from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import { Network } from '../../../../generated/prisma/enums';
import { DevnetConnection } from './devnet-connection';
import { MainnetConnection } from './mainnet-connection';

/** Read-only chain lookups for the funding checks, explicit about which network they hit. */
@Injectable()
export class ChainReader {
    // Rent-exempt minimums only change with a cluster upgrade: one lookup per (network, size) per process.
    private readonly rentBySpace = new Map<string, Promise<bigint>>();

    constructor(
        private readonly devnet: DevnetConnection,
        private readonly mainnet: MainnetConnection,
    ) {}

    /** RPC on the given network; every chain read below is explicit about which one. */
    on(network: Network): DevnetConnection | MainnetConnection {
        return network === Network.MAINNET ? this.mainnet : this.devnet;
    }

    /** The owner's balance of `mint` in base units (lamports for native SOL), read from its ATA. */
    balanceOf(
        owner: PublicKey,
        mint: PublicKey,
        network: Network,
        tokenProgram = TOKEN_PROGRAM_ID,
    ): Promise<bigint> {
        return this.on(network).run(async (c) => {
            if (mint.equals(NATIVE_MINT))
                return BigInt(await c.getBalance(owner));
            const ata = getAssociatedTokenAddressSync(
                mint,
                owner,
                false,
                tokenProgram,
            );
            return getAccount(c, ata, undefined, tokenProgram).then(
                (account) => account.amount,
                (error: unknown) => {
                    if (error instanceof TokenAccountNotFoundError) return 0n;
                    throw error;
                },
            );
        });
    }

    /** Whether `wallet` already holds an associated token account for `mint`. */
    async hasTokenAccount(
        wallet: PublicKey,
        mint: PublicKey,
        network: Network,
    ): Promise<boolean> {
        const ata = getAssociatedTokenAddressSync(mint, wallet);
        return (
            (await this.on(network).run((c) => c.getAccountInfo(ata))) !== null
        );
    }

    /** Lamports an account of `space` bytes needs to be rent-exempt. */
    rentExemptMinimum(space: number, network: Network): Promise<bigint> {
        const key = `${network}:${space}`;
        let rent = this.rentBySpace.get(key);
        if (!rent) {
            rent = this.on(network)
                .run((c) => c.getMinimumBalanceForRentExemption(space))
                .then(BigInt);
            // A failed lookup is not cached, so the next quote retries it.
            void rent.catch(() => this.rentBySpace.delete(key));
            this.rentBySpace.set(key, rent);
        }
        return rent;
    }
}
