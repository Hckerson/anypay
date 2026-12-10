import { Injectable, Logger } from '@nestjs/common';
import type { PublicKey, TransactionInstruction } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { MAX_COMPUTE_UNIT_LIMIT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import type { ExactInBuild } from '../routing/routing.types';
import { ataOf, publicKeyOf } from './keys';
import { MainnetCompiler } from './mainnet-compiler';
import { MAINNET_USDC } from './mainnet-payment';
import { mergeRoutes } from './route-merge';
import { AccountRent } from './account-rent';
import {
    type RelayerCost,
    type Sponsor,
    headroomLimit,
    reimbursementFor,
    relayerLamportsFor,
    sponsoredPrice,
    sponsoredSwapIxs,
} from './sponsorship';
import { createdAtas, lamportsSent } from './tx-costs';

/** A sponsor, the most it can be owed, and the rent known before the route is. */
export interface SponsorTerms extends Sponsor {
    ceiling: bigint;
    knownRent: bigint;
}

export interface Assembly {
    owner: string;
    destinationWallet: string;
    reference: string;
    /** The bill: USDC the vendor receives. */
    outUsdcMinor: bigint;
    /** USDC already in the buyer's account that counts toward the bill (a USDC leg). */
    heldUsdcMinor?: bigint;
    /** Absent: the buyer pays the fee and no reimbursement leg is added. */
    sponsor?: SponsorTerms;
}

/**
 * Turns Jupiter builds (one per leg) that swap into the buyer's USDC account into one
 * transaction paying the vendor from it: probe at the max compute limit, simulate, then set
 * the real limit (used × 1.2) and, when sponsored, the reimbursement it implies. null = too large.
 */
@Injectable()
export class SwapAssembler {
    private readonly logger = new Logger(SwapAssembler.name);

    constructor(
        private readonly compiler: MainnetCompiler,
        private readonly rent: AccountRent,
    ) {}

    async assemble(a: Assembly, builds: ExactInBuild[]) {
        const owner = publicKeyOf(a.owner);
        const s = a.sponsor;
        const feePayer = s?.relayer ?? owner;
        const merged = mergeRoutes(builds);
        const price = s ? sponsoredPrice(merged.price) : merged.price;
        const compile = async (
            limit: bigint,
            unitPrice: bigint,
            reimbursement: bigint,
        ) => {
            const instructions = sponsoredSwapIxs(
                limit,
                unitPrice,
                merged.route,
                {
                    usdc: MAINNET_USDC,
                    owner,
                    vendor: publicKeyOf(a.destinationWallet),
                    relayer: feePayer,
                    bill: a.outUsdcMinor,
                    reimbursement,
                    reference: publicKeyOf(a.reference),
                },
            );
            const compiled = await this.compiler.compileRoute(
                feePayer,
                instructions,
                merged.tables,
            );
            return compiled && { ...compiled, instructions };
        };
        // Probed at price 0: the fee payer never needs SOL for 1.4M units just to be measured.
        const probe = await compile(
            MAX_COMPUTE_UNIT_LIMIT,
            0n,
            s?.ceiling ?? 0n,
        );
        if (!probe) return null;
        const limit = headroomLimit(
            BigInt(await this.compiler.unitsUsed(probe.transaction)),
        );
        const cost =
            s && (await this.cost(s, owner, merged.route, limit, price));
        const reimbursement =
            s && cost ? reimbursementFor(cost, s.solPriceUsdScaled) : 0n;
        const covered = (a.heldUsdcMinor ?? 0n) + merged.minOut;
        if (a.outUsdcMinor + reimbursement > covered) {
            this.logger.warn('swaps cannot cover the bill and the relayer');
            throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
        }
        const final = await compile(limit, price, reimbursement);
        return (
            final && {
                ...final,
                builds,
                minOutUsdcMinor: covered,
                reimbursement,
                relayerAllowanceLamports: cost
                    ? relayerLamportsFor(cost)
                    : null,
                // Leg 0 of a batch (or a lone quote) when it creates a missing USDC account.
                createsAccounts: (s?.knownRent ?? 0n) > 0n,
                // Sponsored: the relayer's lamports out are in the reimbursement instead.
                tipLamports: s ? 0n : lamportsSent(merged.extras, owner),
            }
        );
    }

    /** Everything the relayer spends: what the buyer repays and what it may lose co-signing. */
    private async cost(
        s: SponsorTerms,
        owner: PublicKey,
        route: TransactionInstruction[],
        limit: bigint,
        price: bigint,
    ): Promise<RelayerCost> {
        // Rent of any further account Jupiter's setup has the relayer create.
        const extraRent = await this.rent.missing(
            Network.MAINNET,
            createdAtas(route).filter(
                (a) =>
                    a.payer.equals(s.relayer) &&
                    !a.ata.equals(ataOf(MAINNET_USDC, owner)),
            ),
        );
        return {
            unitLimit: limit,
            unitPrice: price,
            rentLamports: s.knownRent + extraRent,
            sentLamports: lamportsSent(route, s.relayer),
        };
    }
}
