import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ACCOUNT_SIZE, NATIVE_MINT } from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import {
    MAINNET_SCAN_FEE_ESTIMATE_LAMPORTS,
    SYSTEM_ACCOUNT_SPACE,
} from '../../../common/enums/checkout';
import { MIN_SWAP_PAD_BPS, USDC_MINT } from '../../../common/enums/solana';
import { PayError } from '../../../common/errors/pay.error';
import { Network } from '../../../../generated/prisma/enums';
import { usdPrice } from '../checkout/quote-inputs';
import { MARKET_SERVICE, type MarketService } from '../market/market.port';
import { ChainReader } from '../settlement/chain-reader.service';
import { RelayerService } from '../settlement/relayer.service';
import type { FundingContext, ScanSponsor } from './funding-context';

/** Reads, once per scan, what lib/funding needs to judge every option the way the quote will. */
@Injectable()
export class ScanFundingService {
    constructor(
        private readonly chain: ChainReader,
        private readonly config: ConfigService,
        private readonly relayer: RelayerService,
        @Inject(MARKET_SERVICE) private readonly market: MarketService,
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
            sponsor,
        ] = await Promise.all([
            chain.balanceOf(owner, NATIVE_MINT, network),
            chain.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, network),
            chain.rentExemptMinimum(ACCOUNT_SIZE, network),
            chain.balanceOf(vendor, NATIVE_MINT, network),
            chain.hasTokenAccount(vendor, usdc, network),
            this.sponsor(network, owner, usdc),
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
            sponsor,
        };
    }

    /** The quote's gate (enabled, above the floor, wallet under its cap); any refusal means no "fee covered". */
    private async sponsor(
        network: Network,
        owner: PublicKey,
        usdc: PublicKey,
    ): Promise<ScanSponsor | null> {
        try {
            await this.relayer.assertCanSponsor(network, owner.toBase58());
            const [solPriceUsdScaled, ownerHasUsdcAccount] = await Promise.all([
                usdPrice(this.market, NATIVE_MINT.toBase58()),
                this.chain.hasTokenAccount(owner, usdc, network),
            ]);
            return { solPriceUsdScaled, ownerHasUsdcAccount };
        } catch (error) {
            if (error instanceof PayError) return null;
            throw error;
        }
    }
}
