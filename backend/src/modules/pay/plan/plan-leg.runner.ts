import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Keypair, type PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { MainnetConnection } from '../settlement/mainnet-connection';
import type { MainnetPayment } from '../settlement/mainnet-swap.builder';
import { MainnetSwapBuilder } from '../settlement/mainnet-swap.builder';
import { simulationError } from '../settlement/relayer-tx';
import { SponsoredSwapBuilder } from '../settlement/sponsored-swap.builder';
import type { Sponsor } from '../settlement/sponsorship';
import type { LegOverheads } from './plan-inputs';

export interface LegRequest {
    owner: PublicKey;
    /** The invoice's vendor; a preview has none, so a throwaway wallet stands in (its USDC ATA is created). */
    vendor: PublicKey | null;
    mint: string;
    outUsdcMinor: bigint;
    sponsor: Sponsor | null;
}

/** What every leg of one plan shares; each leg adds its mint and USDC out. */
export type PlanLegs = Omit<LegRequest, 'mint' | 'outUsdcMinor'> & {
    /** Each leg's estimated relayer repayment, inside its out; the builder adds the real one. */
    overheads: LegOverheads;
};

export type RunLeg = (
    mint: string,
    out: bigint,
    first: boolean,
) => Promise<LegResult>;

export interface LegResult {
    mint: string;
    outUsdcMinor: bigint;
    /** Token base units the swap spends; null when the leg failed before a route. */
    inBaseUnits: bigint | null;
    /** USDC repaid to the relayer inside this leg; null when the buyer pays the fee. */
    reimbursementUsdcMinor: bigint | null;
    /** null = built and simulated; otherwise why this leg can't pay. */
    failure: PayErrorCode | null;
}

/**
 * One leg of a dust plan, built exactly as its real quote would be (sponsored or not)
 * and simulated against mainnet. Read-only: nothing is signed, sent or stored.
 */
@Injectable()
export class PlanLegRunner {
    constructor(
        private readonly config: ConfigService,
        private readonly mainnet: MainnetConnection,
        private readonly builder: MainnetSwapBuilder,
        private readonly sponsored: SponsoredSwapBuilder,
    ) {}

    /**
     * One plan's leg runner: a picked leg's out includes its estimated relayer repayment, so
     * the leg is built, and reported, as its bill share (out − overhead). Leg 0 is built as
     * the batch's leg 0 (it creates the shared accounts); the rest with that rent covered.
     * A (mint, out, first) leg already built in an earlier pick is reused, not rebuilt.
     */
    memo(plan: PlanLegs): RunLeg {
        const built = new Map<string, Promise<LegResult>>();
        const { overheads, sponsor, ...shared } = plan;
        return (mint, out, first) => {
            const key = `${first}:${mint}:${out}`;
            const known = built.get(key);
            if (known) return known;
            const result = this.run({
                ...shared,
                sponsor:
                    sponsor && !first
                        ? { ...sponsor, sharedRentCovered: true }
                        : sponsor,
                mint,
                outUsdcMinor: out - (first ? overheads.first : overheads.other),
            });
            built.set(key, result);
            return result;
        };
    }

    async run(leg: LegRequest): Promise<LegResult> {
        const result: LegResult = {
            mint: leg.mint,
            outUsdcMinor: leg.outUsdcMinor,
            inBaseUnits: null,
            reimbursementUsdcMinor: null,
            failure: null,
        };
        try {
            const payment = await this.build(leg);
            result.inBaseUnits = payment.inBaseUnits;
            result.reimbursementUsdcMinor = payment.reimbursementUsdcMinor;
            await this.simulate(payment);
        } catch (error) {
            if (!(error instanceof PayError)) throw error;
            result.failure = error.code;
        }
        return result;
    }

    private build(leg: LegRequest): Promise<MainnetPayment> {
        const input = {
            owner: leg.owner.toBase58(),
            destinationWallet: (
                leg.vendor ?? Keypair.generate().publicKey
            ).toBase58(),
            inputMint: leg.mint,
            outUsdcMinor: leg.outUsdcMinor,
            reference: Keypair.generate().publicKey.toBase58(),
            slippageBps: this.config.getOrThrow<number>('SLIPPAGE_BPS'),
        };
        return leg.sponsor
            ? this.sponsored.buildMainnetSwap({ ...input, ...leg.sponsor })
            : this.builder.buildMainnetPayment(input);
    }

    private async simulate(payment: MainnetPayment): Promise<void> {
        const { value } = await this.mainnet.run((c) =>
            c.simulateTransaction(payment.transaction, {
                sigVerify: false,
                replaceRecentBlockhash: true,
                commitment: 'confirmed',
            }),
        );
        if (value.err !== null) {
            throw new PayError(simulationError(value.err, value.logs));
        }
    }
}
