import { Injectable } from '@nestjs/common';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { PAYABLE_INTENT_STATUSES } from '../../../common/enums/checkout';
import { MARKET_DATA_SOURCE } from '../../../common/enums/market';
import { toPublicKey, usdPrice } from '../checkout/quote-inputs';
import { CoinGeckoMarketService } from '../market/market.service';
import { TokenSafetyService } from '../market/token-safety.service';
import { MainnetConnection } from '../settlement/mainnet-connection';
import { DevnetConnection } from '../settlement/devnet-connection';
import { Network } from '../../../../generated/prisma/enums';
import { unpackMint } from '@solana/spl-token';
import { TokenCostService } from './token-cost.service';
import { toReasonDtos } from './token-option';
import {
    TokenCostQueryDto,
    TokenCostResponseDto,
    TokenSafetyResponseDto,
} from './dto';

/** Per-token detail fetched on expand (IC-09) for tokens beyond the scan's top 8. */
@Injectable()
export class TokensService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly market: CoinGeckoMarketService,
        private readonly safety: TokenSafetyService,
        private readonly costs: TokenCostService,
        private readonly mainnet: MainnetConnection,
        private readonly devnet: DevnetConnection,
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
        const [priceUsdScaled, decimals] = await Promise.all([
            usdPrice(this.market, mint.toBase58()),
            this.decimals(mint, intent.network),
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

    /** The mint's on-chain decimals (Token or Token-2022) on the invoice's network. */
    private decimals(
        mint: ReturnType<typeof toPublicKey>,
        network: Network,
    ): Promise<number> {
        const rpc = network === Network.MAINNET ? this.mainnet : this.devnet;
        return rpc.run(async (c) => {
            const account = await c.getAccountInfo(mint);
            try {
                return unpackMint(mint, account, account?.owner).decimals;
            } catch (cause) {
                throw new PayError(PayErrorCode.VALIDATION, { cause });
            }
        });
    }
}
