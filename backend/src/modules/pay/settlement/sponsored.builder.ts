import { Injectable, Logger } from '@nestjs/common';
import { PublicKey, Transaction } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import { AccountRent, classicAta } from './account-rent';
import { ChainReader } from './chain-reader.service';
import { DevnetConnection } from './devnet-connection';
import { publicKeyOf } from './keys';
import { MainnetCompiler } from './mainnet-compiler';
import {
    type MainnetPayment,
    type MainnetPaymentInput,
    paymentOf,
} from './mainnet-payment';
import {
    type Sponsor,
    reimbursementFor,
    relayerLamportsFor,
    settlementIxs,
} from './sponsorship';

export type SponsoredPaymentInput = MainnetPaymentInput & Sponsor;

export interface SponsoredTransfer {
    /** Legacy, fee payer = relayer; the buyer signs as token owner, the relayer co-signs at submit. */
    transaction: Transaction;
    blockhash: string;
    lastValidBlockHeight: number;
    /** USDC leaving the buyer: the bill plus the reimbursement. */
    inBaseUnits: bigint;
    reimbursementUsdcMinor: bigint;
    relayerAllowanceLamports: bigint;
    createsAccounts: boolean;
}

/** Sponsored payments from a buyer's USDC (swaps: SponsoredSwapBuilder); the relayer is repaid in USDC. */
@Injectable()
export class SponsoredBuilder {
    private readonly logger = new Logger(SponsoredBuilder.name);

    constructor(
        private readonly chain: ChainReader,
        private readonly devnet: DevnetConnection,
        private readonly compiler: MainnetCompiler,
        private readonly rent: AccountRent,
    ) {}

    /** Devnet judge mode: a wallet holding only devnet USDC (no SOL) pays the invoice. */
    async buildDevnet(
        input: SponsoredPaymentInput,
    ): Promise<SponsoredTransfer> {
        const { settle, reimbursement, ...relayer } =
            await this.directSettlement(input, Network.DEVNET);
        const { blockhash, lastValidBlockHeight } = await this.devnet.run((c) =>
            c.getLatestBlockhash(),
        );
        const transaction = new Transaction({
            feePayer: input.relayer,
            blockhash,
            lastValidBlockHeight,
        }).add(...settle);
        return {
            transaction,
            blockhash,
            lastValidBlockHeight,
            inBaseUnits: input.outUsdcMinor + reimbursement,
            reimbursementUsdcMinor: reimbursement,
            ...relayer,
        };
    }

    /** Mainnet, paying in USDC: the same three legs as devnet, as a v0 transaction. */
    async buildMainnetUsdc(
        input: SponsoredPaymentInput,
    ): Promise<MainnetPayment> {
        const { settle, reimbursement, ...relayer } =
            await this.directSettlement(input, Network.MAINNET);
        const { transaction, resolved } = await this.compiler.compileDirect(
            input.relayer,
            settle,
        );
        const amounts = {
            inBaseUnits: input.outUsdcMinor + reimbursement,
            minOutUsdcMinor: input.outUsdcMinor,
            route: null,
            tipLamports: 0n,
            reimbursementUsdcMinor: reimbursement,
            ...relayer,
        };
        return paymentOf(transaction, settle, resolved, amounts, false);
    }

    /** Refuses to sponsor when the relayer can't be repaid: its USDC account must already exist. */
    async assertRelayerAccount(network: Network, relayer: PublicKey) {
        const usdc = new PublicKey(USDC_MINT[network]);
        if (!(await this.chain.hasTokenAccount(relayer, usdc, network))) {
            this.logger.warn(`relayer has no ${network} USDC account`);
            throw new PayError(PayErrorCode.SPONSOR_UNAVAILABLE);
        }
    }

    private async directSettlement(
        input: SponsoredPaymentInput,
        network: Network,
    ) {
        const usdc = new PublicKey(USDC_MINT[network]);
        if (input.inputMint !== usdc.toBase58()) {
            // A non-USDC token needs a swap (mainnet only); devnet sponsors USDC alone.
            throw new PayError(PayErrorCode.VALIDATION);
        }
        const owner = publicKeyOf(input.owner);
        const vendor = publicKeyOf(input.destinationWallet);
        await this.assertRelayerAccount(network, input.relayer);
        // A later batch leg: leg 0 already repays the vendor account's rent.
        const rentLamports = input.sharedRentCovered
            ? 0n
            : await this.rent.missing(network, [classicAta(usdc, vendor)]);
        const cost = { unitLimit: 0n, unitPrice: 0n, rentLamports };
        const reimbursement = reimbursementFor(cost, input.solPriceUsdScaled);
        const settle = settlementIxs({
            usdc,
            owner,
            vendor,
            relayer: input.relayer,
            bill: input.outUsdcMinor,
            reimbursement,
            reference: publicKeyOf(input.reference),
        });
        return {
            settle,
            reimbursement,
            relayerAllowanceLamports: relayerLamportsFor(cost),
            createsAccounts: rentLamports > 0n,
        };
    }
}
