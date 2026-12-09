import { Injectable } from '@nestjs/common';
import { NATIVE_MINT } from '@solana/spl-token';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { ATOMIC_MAX_LEGS } from '../../../common/enums/solana';
import type { RouteSummary } from '../routing/routing.types';
import { ataOf, publicKeyOf } from './keys';
import {
    type CompiledPayment,
    MAINNET_USDC,
    paymentOf,
} from './mainnet-payment';
import { SponsoredSwapBuilder } from './sponsored-swap.builder';
import type { Sponsor } from './sponsorship';
import { SwapAssembler } from './swap.assembler';
import { SwapLadder } from './swap-ladder';

export interface AtomicLeg {
    inputMint: string;
    /** This leg's share of the bill. */
    outUsdcMinor: bigint;
}

export interface AtomicPaymentInput {
    owner: string;
    destinationWallet: string;
    reference: string;
    slippageBps: number;
    legs: AtomicLeg[];
}

export interface AtomicLegPayment extends AtomicLeg {
    inBaseUnits: bigint;
    minOutUsdcMinor: bigint;
    /** null for USDC already held (no swap). */
    route: RouteSummary | null;
}

export interface AtomicPayment extends CompiledPayment {
    legs: AtomicLegPayment[];
    /** USDC the legs guarantee together: at least the bill (+ reimbursement when sponsored). */
    minOutUsdcMinor: bigint;
    tipLamports: bigint;
    reimbursementUsdcMinor: bigint | null;
}

/**
 * Atomic dust payment (Phase 0 D1): every leg swaps into the buyer's USDC account in ONE
 * transaction, which then pays the vendor the whole bill (and repays the relayer when
 * sponsored). All legs land or none do. USDC already held counts toward the bill unswapped.
 */
@Injectable()
export class AtomicSwapBuilder {
    constructor(
        private readonly ladder: SwapLadder,
        private readonly assembler: SwapAssembler,
        private readonly sponsoredSwap: SponsoredSwapBuilder,
    ) {}

    async buildAtomic(
        input: AtomicPaymentInput,
        sponsor?: Sponsor,
    ): Promise<AtomicPayment> {
        const mints = input.legs.map((leg) => leg.inputMint);
        const swaps = input.legs.filter(
            (leg) => leg.inputMint !== MAINNET_USDC.toBase58(),
        );
        if (
            input.legs.length < 2 ||
            input.legs.length > ATOMIC_MAX_LEGS ||
            new Set(mints).size !== mints.length ||
            input.legs.some((leg) => leg.outUsdcMinor <= 0n) ||
            // A buyer paying in SOL can pay its own fee; sponsoring is for wallets without SOL.
            (sponsor && mints.includes(NATIVE_MINT.toBase58()))
        ) {
            throw new PayError(PayErrorCode.VALIDATION);
        }
        const owner = publicKeyOf(input.owner);
        const bill = input.legs.reduce(
            (sum, leg) => sum + leg.outUsdcMinor,
            0n,
        );
        const held =
            bill - swaps.reduce((sum, leg) => sum + leg.outUsdcMinor, 0n);
        const terms =
            sponsor &&
            (await this.sponsoredSwap.terms(
                sponsor,
                owner,
                publicKeyOf(input.destinationWallet),
            ));
        const { result, routes } = await this.ladder.fitAll(
            swaps.map((leg, i) => ({
                inputMint: leg.inputMint,
                // The first swap also carries the most the relayer can be owed.
                outUsdcMinor:
                    leg.outUsdcMinor + (i === 0 && terms ? terms.ceiling : 0n),
                taker: input.owner,
                destinationTokenAccount: ataOf(MAINNET_USDC, owner).toBase58(),
                slippageBps: input.slippageBps,
                payer: sponsor?.relayer.toBase58(),
            })),
            (builds) =>
                this.assembler.assemble(
                    {
                        ...input,
                        outUsdcMinor: bill,
                        heldUsdcMinor: held,
                        sponsor: terms,
                    },
                    builds,
                ),
        );
        const legs = input.legs.map((leg): AtomicLegPayment => {
            const i = swaps.indexOf(leg);
            return i < 0
                ? {
                      ...leg,
                      inBaseUnits: leg.outUsdcMinor,
                      minOutUsdcMinor: leg.outUsdcMinor,
                      route: null,
                  }
                : {
                      ...leg,
                      inBaseUnits: result.builds[i].inAmount,
                      minOutUsdcMinor: result.builds[i].minOutAmount,
                      route: routes[i],
                  };
        });
        return paymentOf(
            result.transaction,
            result.instructions,
            result.resolved,
            {
                legs,
                minOutUsdcMinor: result.minOutUsdcMinor,
                tipLamports: result.tipLamports,
                reimbursementUsdcMinor: terms ? result.reimbursement : null,
            },
            !terms,
        );
    }
}
