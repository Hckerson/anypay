import { Inject, Injectable } from '@nestjs/common';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    PAYABLE_INTENT_STATUSES,
    SOL_DECIMALS,
    USDC_PRICE_USD_SCALED,
} from '../../../common/enums/checkout';
import { MARKET_DATA_SOURCE } from '../../../common/enums/market';
import { toPublicKey, usdPrice } from '../checkout/quote-inputs';
import {
    MARKET_DATA_SERVICE,
    type MarketDataService,
} from '../market/market.port';
import { TokenSafetyService } from '../market/token-safety.service';
import { MainnetConnection } from '../settlement/mainnet-connection';
import { Network } from '../../../../generated/prisma/enums';
import {
    NATIVE_MINT,
    TOKEN_2022_PROGRAM_ID,
    TOKEN_PROGRAM_ID,
    unpackMint,
} from '@solana/spl-token';
import type { PublicKey } from '@solana/web3.js';
import { USDC_DECIMALS } from '../../../common/enums/money';
import { USDC_MINT } from '../../../common/enums/solana';
import { TokenCostService } from './token-cost.service';
import { toReasonDtos } from './token-option';
import {
    TokenCostQueryDto,
    TokenCostResponseDto,
    TokenSafetyResponseDto,
} from './dto';

const TOKEN_PROGRAMS = [TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID];

/** Per-token detail fetched on expand (IC-09) for tokens beyond the scan's top 8. */
@Injectable()
export class TokensService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        @Inject(MARKET_DATA_SERVICE) private readonly market: MarketDataService,
        private readonly safety: TokenSafetyService,
        private readonly costs: TokenCostService,
        private readonly mainnet: MainnetConnection,
    ) {}

    async safetyOf(mintInput: string): Promise<TokenSafetyResponseDto> {
        const mint = toPublicKey(mintInput).toBase58();
        const result = await this.safety.assess(mint);
        return {
            mint,
            symbol: result.info?.symbol ?? null,
            name: result.info?.name ?? null,
            logoUrl: result.info?.imageUrl ?? null,
            level: result.level,
            reasons: toReasonDtos(result.reasons),
            rulesVersion: result.rulesVersion,
            source: MARKET_DATA_SOURCE,
        };
    }

    async costOf(
        mintInput: string,
        query: TokenCostQueryDto,
    ): Promise<TokenCostResponseDto> {
        const mint = toPublicKey(mintInput);
        const owner = toPublicKey(query.owner).toBase58();
        const intent = await this.invoiceRepo.findUnique({
            where: { id: query.intentId },
            select: {
                network: true,
                status: true,
                usdcTargetMinor: true,
                usdcReceivedMinor: true,
            },
        });
        if (!intent) throw new PayError(PayErrorCode.NOT_FOUND);
        const remaining = intent.usdcTargetMinor - intent.usdcReceivedMinor;
        if (
            !PAYABLE_INTENT_STATUSES.includes(intent.status) ||
            remaining <= 0n
        ) {
            throw new PayError(PayErrorCode.INVOICE_NOT_PAYABLE);
        }
        const [priceUsdScaled, decimals] =
            intent.network === Network.DEVNET
                ? await this.devnetAsset(mint)
                : await Promise.all([
                      usdPrice(this.market, mint.toBase58()),
                      this.mainnetDecimals(mint),
                  ]);
        const cost = await this.costs.cost({
            network: intent.network,
            mint: mint.toBase58(),
            owner,
            decimals,
            priceUsdScaled,
            remainingUsdcMinor: remaining,
        });
        return {
            mint: mint.toBase58(),
            inBaseUnits: cost.inBaseUnits.toString(),
            remainingUsdcMinor: remaining.toString(),
            premiumBps: cost.premiumBps,
        };
    }

    /** Devnet settles only native SOL (at the real mainnet price, BR-8) and devnet USDC (at par). */
    private async devnetAsset(mint: PublicKey): Promise<[bigint, number]> {
        if (mint.toBase58() === USDC_MINT[Network.DEVNET]) {
            return [USDC_PRICE_USD_SCALED, USDC_DECIMALS];
        }
        if (!mint.equals(NATIVE_MINT))
            throw new PayError(PayErrorCode.VALIDATION);
        return [
            await usdPrice(this.market, NATIVE_MINT.toBase58()),
            SOL_DECIMALS,
        ];
    }

    /** The mint's on-chain decimals; only an account owned by Token or Token-2022 is a mint. */
    private mainnetDecimals(mint: PublicKey): Promise<number> {
        return this.mainnet.run(async (c) => {
            const account = await c.getAccountInfo(mint);
            if (
                !account ||
                !TOKEN_PROGRAMS.some((p) => p.equals(account.owner))
            ) {
                throw new PayError(PayErrorCode.VALIDATION);
            }
            try {
                return unpackMint(mint, account, account.owner).decimals;
            } catch (cause) {
                throw new PayError(PayErrorCode.VALIDATION, { cause });
            }
        });
    }
}
