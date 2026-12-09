import { Injectable } from '@nestjs/common';
import {
    createAssociatedTokenAccountIdempotentInstruction,
    createTransferCheckedInstruction,
} from '@solana/spl-token';
import { SystemProgram } from '@solana/web3.js';
import { USDC_DECIMALS } from '../../../common/enums/money';
import { ataOf, publicKeyOf } from './keys';
import { MainnetCompiler } from './mainnet-compiler';
import {
    MAINNET_USDC,
    type MainnetPayment,
    type MainnetPaymentInput,
    paymentOf,
} from './mainnet-payment';
import { SwapLadder } from './swap-ladder';
import { lamportsSent, toInstruction, withReference } from './tx-costs';

export type {
    CreatedAta,
    MainnetPayment,
    MainnetPaymentInput,
} from './mainnet-payment';

/**
 * Builds the unsigned mainnet payment the buyer pays fees on: a direct USDC transfer, or
 * a Jupiter swap that never guarantees less USDC than the invoice. Either way it creates
 * the vendor's USDC account if missing and carries the quote reference.
 */
@Injectable()
export class MainnetSwapBuilder {
    constructor(
        private readonly ladder: SwapLadder,
        private readonly compiler: MainnetCompiler,
    ) {}

    async buildMainnetPayment(
        input: MainnetPaymentInput,
    ): Promise<MainnetPayment> {
        const owner = publicKeyOf(input.owner);
        const vendor = publicKeyOf(input.destinationWallet);
        const reference = publicKeyOf(input.reference);
        const vendorAta = ataOf(MAINNET_USDC, vendor);
        // The buyer pays the vendor ATA rent, as on devnet.
        const createVendorAta =
            createAssociatedTokenAccountIdempotentInstruction(
                owner,
                vendorAta,
                vendor,
                MAINNET_USDC,
            );

        if (input.inputMint === MAINNET_USDC.toBase58()) {
            // Jupiter can't swap USDC into USDC: pay it straight to the vendor.
            const transfer = createTransferCheckedInstruction(
                ataOf(MAINNET_USDC, owner),
                MAINNET_USDC,
                vendorAta,
                owner,
                input.outUsdcMinor,
                USDC_DECIMALS,
            );
            const instructions = [
                createVendorAta,
                withReference(transfer, reference),
            ];
            const { transaction, resolved } = await this.compiler.compileDirect(
                owner,
                instructions,
            );
            return paymentOf(
                transaction,
                instructions,
                resolved,
                {
                    inBaseUnits: input.outUsdcMinor,
                    minOutUsdcMinor: input.outUsdcMinor,
                    route: null,
                    tipLamports: 0n,
                    reimbursementUsdcMinor: null,
                    relayerAllowanceLamports: null,
                    createsAccounts: false,
                },
                true,
            );
        }

        const { result, route } = await this.ladder.fit(
            {
                inputMint: input.inputMint,
                outUsdcMinor: input.outUsdcMinor,
                taker: input.owner,
                destinationTokenAccount: vendorAta.toBase58(),
                slippageBps: input.slippageBps,
            },
            async (build) => {
                const { computeBudget, setup, swap, cleanup, other, tip } =
                    build.instructions;
                // 0-lamport self transfer carries the reference: SPL Memo rejects
                // non-signer accounts, and Jupiter's swap stays untouched.
                const referenceIx = withReference(
                    SystemProgram.transfer({
                        fromPubkey: owner,
                        toPubkey: owner,
                        lamports: 0,
                    }),
                    reference,
                );
                const extras = [...other, ...(tip ? [tip] : [])].map(
                    toInstruction,
                );
                const instructions = [
                    ...computeBudget.map(toInstruction),
                    // Jupiter's setup creates only the taker's accounts.
                    createVendorAta,
                    ...[...setup, swap, ...(cleanup ? [cleanup] : [])].map(
                        toInstruction,
                    ),
                    ...extras,
                    referenceIx,
                ];
                const compiled = await this.compiler.compileRoute(
                    owner,
                    instructions,
                    build.addressLookupTableAddresses,
                );
                return compiled && { ...compiled, instructions, build, extras };
            },
        );
        return paymentOf(
            result.transaction,
            result.instructions,
            result.resolved,
            {
                inBaseUnits: result.build.inAmount,
                minOutUsdcMinor: result.build.minOutAmount,
                route,
                // Setup's SOL wrap is already in inBaseUnits; only tips and extras add to it.
                tipLamports: lamportsSent(result.extras, owner),
                reimbursementUsdcMinor: null,
                relayerAllowanceLamports: null,
                createsAccounts: false,
            },
            true,
        );
    }
}
