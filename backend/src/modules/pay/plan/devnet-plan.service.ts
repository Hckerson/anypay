import { Inject, Injectable } from '@nestjs/common';
import { ACCOUNT_SIZE, NATIVE_MINT } from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import {
    SOL_DECIMALS,
    SOL_FEE_HEADROOM_LAMPORTS,
    SYSTEM_ACCOUNT_SPACE,
} from '../../../common/enums/checkout';
import { MARKET_DATA_SOURCE } from '../../../common/enums/market';
import { USDC_DECIMALS } from '../../../common/enums/money';
import { PayErrorCode } from '../../../common/enums/pay';
import { PLAN_SPONSORED_SOL_TEXT } from '../../../common/enums/plan';
import { Network } from '../../../../generated/prisma/enums';
import { settlementSymbol, usdPrice } from '../checkout/quote-inputs';
import { QuotesService } from '../checkout/quotes.service';
import { MARKET_SERVICE, type MarketService } from '../market/market.port';
import { ChainReader } from '../settlement/chain-reader.service';
import { reimbursementFor } from '../settlement/sponsorship';
import type { PlanDroppedDto, PlanResponseDto } from './dto';
import {
    DEVNET_SOL,
    DEVNET_USDC,
    type DevnetWallet,
    pickDevnet,
    pickSponsoredDevnet,
    usdcCovers,
} from './devnet-pick';
import { toLegDto } from './plan-dto';
import { DevnetLegRunner } from './devnet-leg.runner';
import type { PlanRequest } from './plan.service';

const { DEVNET } = Network;

export type DevnetPlanRequest = Omit<PlanRequest, 'vendor'> & {
    vendor: PublicKey;
};

const token = (mint: string, decimals: number) =>
    [
        mint,
        { symbol: settlementSymbol(new PublicKey(mint)), decimals },
    ] as const;

const TOKENS = new Map([
    token(DEVNET_USDC, USDC_DECIMALS),
    token(DEVNET_SOL, SOL_DECIMALS),
]);

/**
 * A devnet invoice's plan: devnet USDC and native SOL (at CoinGecko's live SOL price, as
 * devnet quotes are priced), at most 2 legs, each prepared as the devnet batch would
 * (DevnetLegRunner), so an `ok` leg quotes. Read-only: nothing is booked, signed or sent.
 */
@Injectable()
export class DevnetPlanService {
    constructor(
        private readonly chain: ChainReader,
        @Inject(MARKET_SERVICE) private readonly market: MarketService,
        private readonly quotes: QuotesService,
        private readonly legs: DevnetLegRunner,
    ) {}

    async plan(req: DevnetPlanRequest): Promise<PlanResponseDto> {
        const { owner, vendor, targetUsdcMinor: target } = req;
        const [w, sponsor] = await Promise.all([
            this.wallet(owner, vendor),
            req.sponsored
                ? this.quotes.sponsorFor(DEVNET, owner)
                : Promise.resolve(undefined),
        ]);
        const pick = sponsor
            ? pickSponsoredDevnet(
                  target,
                  w.usdc,
                  // As SponsoredBuilder.buildDevnet prices it: the vendor account's rent only.
                  reimbursementFor(
                      {
                          unitLimit: 0n,
                          unitPrice: 0n,
                          rentLamports: w.vendorAtaRent,
                      },
                      sponsor.solPriceUsdScaled,
                  ),
              )
            : pickDevnet(target, w, await this.solPrice(target, w));
        const results = await this.legs.run(owner, vendor, pick.legs, sponsor);
        // Sponsored, SOL is never a leg; when it could have helped, say why it was left out.
        const dropped: PlanDroppedDto[] =
            sponsor && pick.shortUsdcMinor > 0n && w.lamports > 0n
                ? [
                      {
                          mint: DEVNET_SOL,
                          symbol: TOKENS.get(DEVNET_SOL)?.symbol ?? null,
                          failure: PayErrorCode.VALIDATION,
                          failureText: PLAN_SPONSORED_SOL_TEXT,
                      },
                  ]
                : [];
        return {
            owner: owner.toBase58(),
            targetUsdcMinor: target.toString(),
            shortUsdcMinor: pick.shortUsdcMinor.toString(),
            legs: results.map((r) => toLegDto(r, TOKENS)),
            payable:
                pick.shortUsdcMinor === 0n &&
                results.length > 0 &&
                results.every((r) => r.failure === null),
            sponsored: sponsor !== undefined,
            dropped,
            skipped: [],
            plannedAt: new Date(),
            source: MARKET_DATA_SOURCE,
        };
    }

    private async wallet(
        owner: PublicKey,
        vendor: PublicKey,
    ): Promise<DevnetWallet> {
        const usdc = new PublicKey(DEVNET_USDC);
        const { chain } = this;
        const [
            tokens,
            lamports,
            rentExempt,
            ataRent,
            vendorHas,
            vendorLamports,
        ] = await Promise.all([
            chain.balanceOf(owner, usdc, DEVNET),
            chain.balanceOf(owner, NATIVE_MINT, DEVNET),
            chain.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, DEVNET),
            chain.rentExemptMinimum(ACCOUNT_SIZE, DEVNET),
            chain.hasTokenAccount(vendor, usdc, DEVNET),
            chain.balanceOf(vendor, NATIVE_MINT, DEVNET),
        ]);
        return {
            usdc: tokens,
            lamports,
            rentExempt,
            vendorAtaRent: vendorHas ? 0n : ataRent,
            vendorLamports,
        };
    }

    /** SOL's live price, only when USDC can't cover alone and the wallet has SOL to spend. */
    private async solPrice(
        target: bigint,
        w: DevnetWallet,
    ): Promise<bigint | null> {
        if (usdcCovers(target, w)) return null;
        if (w.lamports <= w.rentExempt + SOL_FEE_HEADROOM_LAMPORTS) return null;
        return usdPrice(this.market, DEVNET_SOL);
    }
}
