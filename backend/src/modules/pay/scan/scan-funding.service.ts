import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ACCOUNT_SIZE, NATIVE_MINT } from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import {
    MAINNET_SCAN_FEE_ESTIMATE_LAMPORTS,
    SYSTEM_ACCOUNT_SPACE,
} from '../../../common/enums/checkout';
import { MIN_SWAP_PAD_BPS, USDC_MINT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import { ChainReader } from '../settlement/chain-reader.service';
import type { FundingContext } from './funding-context';

/** Reads, once per scan, what lib/funding needs to judge every option the way the quote will. */
@Injectable()
export class ScanFundingService {
    constructor(
        private readonly chain: ChainReader,
        private readonly config: ConfigService,
    ) {}

    async context(
        network: Network,
        owner: PublicKey,
        vendor: PublicKey,
    ): Promise<FundingContext> {
        const { chain } = this;
        const usdc = new PublicKey(USDC_MINT[network]);
        const [
            lamports,
            rentExempt,
            tokenAccountRent,
            vendorLamports,
            vendorHasUsdcAccount,
        ] = await Promise.all([
            chain.balanceOf(owner, NATIVE_MINT, network),
            chain.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, network),
            chain.rentExemptMinimum(ACCOUNT_SIZE, network),
            chain.balanceOf(vendor, NATIVE_MINT, network),
            chain.hasTokenAccount(vendor, usdc, network),
        ]);
        return {
            network,
            lamports,
            rentExempt,
            tokenAccountRent,
            vendorLamports,
            vendorHasUsdcAccount,
            padBps: Math.max(
                this.config.getOrThrow<number>('SLIPPAGE_BPS'),
                MIN_SWAP_PAD_BPS,
            ),
            feeEstimate: MAINNET_SCAN_FEE_ESTIMATE_LAMPORTS,
        };
    }
}
