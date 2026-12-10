import {
    PublicKey,
    type TransactionInstruction,
    type VersionedTransaction,
} from '@solana/web3.js';
import { USDC_MINT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import type { RouteSummary } from '../routing/routing.types';
import type { ResolvedTables } from './mainnet-compiler';
import { type CreatedAta, createdAtas, feeLamports } from './tx-costs';

export type { CreatedAta } from './tx-costs';

export const MAINNET_USDC = new PublicKey(USDC_MINT[Network.MAINNET]);

export interface MainnetPaymentInput {
    owner: string;
    destinationWallet: string;
    inputMint: string;
    outUsdcMinor: bigint;
    reference: string;
    slippageBps: number;
}

/** What every compiled mainnet payment carries, one leg or several. */
export interface CompiledPayment {
    /** Unsigned; the owner signs it in their wallet (and the relayer co-signs when sponsored). */
    transaction: VersionedTransaction;
    blockhash: string;
    lastValidBlockHeight: number;
    /** ATAs the BUYER funds if missing; the funding check prices the ones that are. */
    createdAtas: CreatedAta[];
    /** Upper bound of the network and priority fee the buyer is charged (0 when sponsored). */
    feeLamports: bigint;
}

export interface MainnetPayment extends CompiledPayment {
    inBaseUnits: bigint;
    minOutUsdcMinor: bigint;
    /** null for a direct USDC transfer (no swap). */
    route: RouteSummary | null;
    /** Lamports Jupiter's tip and other instructions take from the buyer's wallet. */
    tipLamports: bigint;
    /** USDC the buyer repays the relayer inside the transaction; null when the buyer pays fees. */
    reimbursementUsdcMinor: bigint | null;
    /** Most lamports the relayer may spend co-signing (what that USDC repays); null when unsponsored. */
    relayerAllowanceLamports: bigint | null;
    /** It creates a USDC account later legs of a sponsored batch rely on: submit it first. */
    createsAccounts: boolean;
}

/** The payment record of a compiled transaction, with the fee and rent `payer` funds. */
export const paymentOf = <Amounts extends object>(
    transaction: VersionedTransaction,
    instructions: TransactionInstruction[],
    { blockhash, lastValidBlockHeight }: ResolvedTables,
    amounts: Amounts,
    buyerPaysFees: boolean,
): Amounts & CompiledPayment => ({
    ...amounts,
    transaction,
    blockhash,
    lastValidBlockHeight,
    createdAtas: buyerPaysFees ? createdAtas(instructions) : [],
    feeLamports: buyerPaysFees
        ? feeLamports(
              instructions,
              transaction.message.header.numRequiredSignatures,
          )
        : 0n,
});
