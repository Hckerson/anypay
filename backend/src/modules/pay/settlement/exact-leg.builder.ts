import { Injectable } from '@nestjs/common';
import { ataOf, publicKeyOf } from './keys';
import {
    MAINNET_USDC,
    type MainnetPayment,
    type MainnetPaymentInput,
    paymentOf,
} from './mainnet-payment';
import { SwapAssembler } from './swap.assembler';
import { SwapLadder } from './swap-ladder';

/**
 * One unsponsored leg of a dust batch (B3): swap into the buyer's USDC account, then pay the
 * vendor exactly the leg's share. An ExactIn surplus stays with the buyer, so a leg landing
 * early can never push the invoice to PAID ahead of the others (no DUPLICATE leg).
 */
@Injectable()
export class ExactLegBuilder {
    constructor(
        private readonly ladder: SwapLadder,
        private readonly assembler: SwapAssembler,
    ) {}

    async build(input: MainnetPaymentInput): Promise<MainnetPayment> {
        const owner = publicKeyOf(input.owner);
        const { result, route } = await this.ladder.fit(
            {
                inputMint: input.inputMint,
                outUsdcMinor: input.outUsdcMinor,
                taker: input.owner,
                destinationTokenAccount: ataOf(MAINNET_USDC, owner).toBase58(),
                slippageBps: input.slippageBps,
            },
            (build) => this.assembler.assemble(input, [build]),
        );
        return paymentOf(
            result.transaction,
            result.instructions,
            result.resolved,
            {
                inBaseUnits: result.builds[0].inAmount,
                minOutUsdcMinor: result.minOutUsdcMinor,
                route,
                tipLamports: result.tipLamports,
                reimbursementUsdcMinor: null,
                relayerAllowanceLamports: null,
                createsAccounts: false,
            },
            true,
        );
    }
}
