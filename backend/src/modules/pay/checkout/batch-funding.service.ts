import { Injectable } from '@nestjs/common';
import {
    ACCOUNT_SIZE,
    NATIVE_MINT,
    getAssociatedTokenAddressSync,
} from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import {
    SOL_FEE_HEADROOM_LAMPORTS,
    SYSTEM_ACCOUNT_SPACE,
} from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';
import {
    type BatchLeg,
    batchShortfall,
    legRents,
} from '../../../lib/batch-funding';
import type { MainnetPayment } from '../settlement/mainnet-payment';
import { ChainReader } from '../settlement/chain-reader.service';
import { MainnetFundingService } from './mainnet-funding.service';

const { DEVNET, MAINNET } = Network;

export interface MainnetBatchLeg {
    mint: PublicKey;
    payment: Pick<
        MainnetPayment,
        'inBaseUnits' | 'feeLamports' | 'tipLamports' | 'createdAtas'
    >;
}

export interface DevnetBatchLeg {
    mint: PublicKey;
    amount: bigint;
}

const native = (mint: PublicKey) => mint.equals(NATIVE_MINT);

/** Refuses an unfundable batch, else resolves to the rent each leg pays (a shared account once). */
const refuse = (
    lamports: bigint,
    rentExempt: bigint,
    tokens: Record<string, bigint>,
    legs: BatchLeg[],
): bigint[] => {
    const shortfall = batchShortfall({ lamports, rentExempt, tokens, legs });
    if (shortfall) throw new PayError(shortfall);
    return legRents(legs);
};

/**
 * A dust plan's unsponsored legs against one wallet, before any quote is booked: each leg's
 * own check sees the whole balance, so legs that each fit can still overspend it together.
 * Per-leg checks (too-small amounts, simulation) still run; sponsored legs need no SOL.
 */
@Injectable()
export class BatchFundingService {
    constructor(
        private readonly chain: ChainReader,
        private readonly mainnet: MainnetFundingService,
    ) {}

    async assertMainnetBatchFundable(
        owner: PublicKey,
        legs: readonly MainnetBatchLeg[],
    ): Promise<bigint[]> {
        const atas = new Map(
            legs
                .flatMap((l) => l.payment.createdAtas)
                .map((a) => [a.ata.toBase58(), a]),
        );
        const [lamports, rentExempt, tokens, rents] = await Promise.all([
            this.chain.balanceOf(owner, NATIVE_MINT, MAINNET),
            this.chain.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, MAINNET),
            this.balances(legs, (m) => this.mainnet.tokenBalance(owner, m)),
            Promise.all(
                [...atas.values()].map((a) => this.mainnet.missingAtaRent([a])),
            ),
        ]);
        const rentOf = new Map([...atas.keys()].map((k, i) => [k, rents[i]]));
        return refuse(
            lamports,
            rentExempt,
            tokens,
            legs.map(({ mint, payment: p }) => ({
                mint: mint.toBase58(),
                tokensNeeded: native(mint) ? 0n : p.inBaseUnits,
                lamportsSpent:
                    (native(mint) ? p.inBaseUnits : 0n) +
                    p.feeLamports +
                    p.tipLamports,
                newAccounts: p.createdAtas.map(({ ata }) => ({
                    address: ata.toBase58(),
                    rent: rentOf.get(ata.toBase58()) ?? 0n,
                })),
            })),
        );
    }

    /** Devnet legs (USDC, SOL): each pays the fee headroom; a missing vendor USDC account is paid once. */
    async assertDevnetBatchFundable(
        owner: PublicKey,
        destination: PublicKey,
        legs: readonly DevnetBatchLeg[],
    ): Promise<bigint[]> {
        const { chain } = this;
        const [lamports, rentExempt, ataRent, tokens, vendorHas] =
            await Promise.all([
                chain.balanceOf(owner, NATIVE_MINT, DEVNET),
                chain.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, DEVNET),
                chain.rentExemptMinimum(ACCOUNT_SIZE, DEVNET),
                this.balances(legs, (m) => chain.balanceOf(owner, m, DEVNET)),
                Promise.all(
                    legs.map((l) =>
                        chain.hasTokenAccount(destination, l.mint, DEVNET),
                    ),
                ),
            ]);
        return refuse(
            lamports,
            rentExempt,
            tokens,
            legs.map(({ mint, amount }, i) => ({
                mint: mint.toBase58(),
                tokensNeeded: native(mint) ? 0n : amount,
                lamportsSpent:
                    (native(mint) ? amount : 0n) + SOL_FEE_HEADROOM_LAMPORTS,
                newAccounts:
                    native(mint) || vendorHas[i]
                        ? []
                        : [
                              {
                                  address: getAssociatedTokenAddressSync(
                                      mint,
                                      destination,
                                  ).toBase58(),
                                  rent: ataRent,
                              },
                          ],
            })),
        );
    }

    /** Each SPL leg's balance, by mint; native SOL is read as lamports. */
    private async balances(
        legs: readonly { mint: PublicKey }[],
        read: (mint: PublicKey) => Promise<bigint>,
    ): Promise<Record<string, bigint>> {
        const spl = legs.filter((l) => !native(l.mint));
        const values = await Promise.all(spl.map((l) => read(l.mint)));
        return Object.fromEntries(
            spl.map((l, i) => [l.mint.toBase58(), values[i]]),
        );
    }
}
