import { Injectable } from '@nestjs/common';
import { NATIVE_MINT } from '@solana/spl-token';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    MAX_COMPUTE_UNIT_LIMIT,
    SPONSORED_MAX_UNIT_PRICE,
} from '../../../common/enums/solana';
import type { PublicKey } from '@solana/web3.js';
import { Network } from '../../../../generated/prisma/enums';
import { ataOf, publicKeyOf } from './keys';
import {
    MAINNET_USDC,
    type MainnetPayment,
    paymentOf,
} from './mainnet-payment';
import { AccountRent, classicAta } from './account-rent';
import { SwapAssembler, type SponsorTerms } from './swap.assembler';
import {
    type SponsoredPaymentInput,
    SponsoredBuilder,
} from './sponsored.builder';
import { type Sponsor, reimbursementFor } from './sponsorship';
import { SwapLadder } from './swap-ladder';

/**
 * Mainnet sponsored swap (Phase 0 Z2): create the buyer's USDC account, swap into it with the
 * relayer as Jupiter's payer, then pay the vendor and repay the relayer from it. The account
 * is never closed: an ExactIn swap leaves surplus USDC, which stays with the buyer as change.
 */
@Injectable()
export class SponsoredSwapBuilder {
    constructor(
        private readonly ladder: SwapLadder,
        private readonly assembler: SwapAssembler,
        private readonly sponsored: SponsoredBuilder,
        private readonly rent: AccountRent,
    ) {}

    async buildMainnetSwap(
        input: SponsoredPaymentInput,
    ): Promise<MainnetPayment> {
        if (input.inputMint === MAINNET_USDC.toBase58()) {
            return this.sponsored.buildMainnetUsdc(input);
        }
        // A buyer paying in SOL can pay its own fee; sponsoring is for wallets without SOL.
        if (input.inputMint === NATIVE_MINT.toBase58()) {
            throw new PayError(PayErrorCode.VALIDATION);
        }
        const owner = publicKeyOf(input.owner);
        const sponsor = await this.terms(
            input,
            owner,
            publicKeyOf(input.destinationWallet),
        );
        const { result, route } = await this.ladder.fit(
            {
                inputMint: input.inputMint,
                outUsdcMinor: input.outUsdcMinor + sponsor.ceiling,
                taker: input.owner,
                destinationTokenAccount: ataOf(MAINNET_USDC, owner).toBase58(),
                slippageBps: input.slippageBps,
                payer: input.relayer.toBase58(),
            },
            (build) => this.assembler.assemble({ ...input, sponsor }, [build]),
        );
        return paymentOf(
            result.transaction,
            result.instructions,
            result.resolved,
            {
                inBaseUnits: result.builds[0].inAmount,
                minOutUsdcMinor: result.minOutUsdcMinor,
                route,
                tipLamports: 0n,
                reimbursementUsdcMinor: result.reimbursement,
                relayerAllowanceLamports: result.relayerAllowanceLamports,
                createsAccounts: result.createsAccounts,
            },
            false,
        );
    }

    /**
     * Checks the relayer can be repaid, then sizes what it can be owed before the route is
     * known: the max compute limit at the capped price, plus the rent of the buyer's and the
     * vendor's USDC accounts if missing.
     */
    async terms(
        sponsor: Sponsor,
        owner: PublicKey,
        vendor: PublicKey,
    ): Promise<SponsorTerms> {
        await this.sponsored.assertRelayerAccount(
            Network.MAINNET,
            sponsor.relayer,
        );
        // A later batch leg: leg 0 already repays these two accounts' rent.
        const knownRent = sponsor.sharedRentCovered
            ? 0n
            : await this.rent.missing(Network.MAINNET, [
                  classicAta(MAINNET_USDC, owner),
                  classicAta(MAINNET_USDC, vendor),
              ]);
        const ceiling = reimbursementFor(
            {
                unitLimit: MAX_COMPUTE_UNIT_LIMIT,
                unitPrice: SPONSORED_MAX_UNIT_PRICE,
                rentLamports: knownRent,
            },
            sponsor.solPriceUsdScaled,
        );
        return {
            relayer: sponsor.relayer,
            solPriceUsdScaled: sponsor.solPriceUsdScaled,
            ceiling,
            knownRent,
        };
    }
}
