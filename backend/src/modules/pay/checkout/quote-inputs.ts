import { NATIVE_MINT, unpackMint } from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_DECIMALS } from '../../../common/enums/money';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    SOL_DECIMALS,
    USDC_PRICE_USD_SCALED,
} from '../../../common/enums/checkout';
import { Network, SafetyLevel } from '../../../../generated/prisma/enums';
import { usdcToTokenBaseUnits } from '../../../lib/money';
import type { MarketService } from '../market/market.port';
import type { TokenSafetyService } from '../market/token-safety.service';
import type { MainnetConnection } from '../settlement/mainnet-connection';
import type { QuoteResponseDto } from './dto';
import { DEVNET_TOKEN_LABEL } from '../../../common/enums/market';

/** SOL and USDC on either network: CoinGecko token info is never fetched for them. */
export const settlementSymbol = (mint: PublicKey): string | null => {
    if (mint.equals(NATIVE_MINT)) return DEVNET_TOKEN_LABEL.SOL.symbol;
    const usdc = Object.values(USDC_MINT).includes(mint.toBase58());
    return usdc ? DEVNET_TOKEN_LABEL.USDC.symbol : null;
};

/** A wallet or mint from the request; anything that isn't a public key is VALIDATION. */
export const toPublicKey = (value: string): PublicKey => {
    try {
        return new PublicKey(value);
    } catch {
        throw new PayError(PayErrorCode.VALIDATION);
    }
};

/** Live USD price of one mint (scaled), or PRICE_UNAVAILABLE. */
export const usdPrice = async (
    market: MarketService,
    mint: string,
): Promise<bigint> => {
    const prices = await market.tokenPrices([mint]).catch((cause: unknown) => {
        throw new PayError(PayErrorCode.PRICE_UNAVAILABLE, { cause });
    });
    const price = prices[mint] ?? null;
    if (price === null || price <= 0n) {
        throw new PayError(PayErrorCode.PRICE_UNAVAILABLE);
    }
    return price;
};

export interface BookedQuote {
    quote: { id: string; expiresAt: Date };
    mint: string;
    inBaseUnits: bigint;
    outUsdcMinor: bigint;
    /** The serialized, still unsigned transaction. */
    transaction: Uint8Array;
    reimbursementUsdcMinor: bigint | null;
    createsAccounts: boolean;
    /** Rent the buyer pays for accounts this transaction creates; null when sponsored. */
    rentLamports: bigint | null;
}

/** The API answer for a booked quote, either network, sponsored or not. */
export const quoteResponse = (b: BookedQuote): QuoteResponseDto => ({
    quoteId: b.quote.id,
    mint: b.mint,
    inBaseUnits: b.inBaseUnits.toString(),
    outUsdcMinor: b.outUsdcMinor.toString(),
    expiresAt: b.quote.expiresAt,
    transaction: Buffer.from(b.transaction).toString('base64'),
    sponsored: b.reimbursementUsdcMinor !== null,
    reimbursementUsdcMinor: b.reimbursementUsdcMinor?.toString() ?? null,
    createsAccounts: b.createsAccounts,
    rentLamports: b.rentLamports?.toString() ?? null,
});

export interface PricedAmount {
    symbol: string | null;
    decimals: number;
    inBaseUnits: bigint;
    priceUsdScaled: bigint;
}

/** Devnet settles only native SOL (priced at the real mainnet rate, BR-8) or devnet USDC. */
export const devnetPricing = async (
    market: MarketService,
    mint: PublicKey,
    remaining: bigint,
): Promise<PricedAmount> => {
    if (mint.toBase58() === USDC_MINT[Network.DEVNET]) {
        return {
            symbol: settlementSymbol(mint),
            decimals: USDC_DECIMALS,
            inBaseUnits: remaining,
            priceUsdScaled: USDC_PRICE_USD_SCALED,
        };
    }
    if (!mint.equals(NATIVE_MINT)) throw new PayError(PayErrorCode.VALIDATION);
    const price = await usdPrice(market, NATIVE_MINT.toBase58());
    return {
        symbol: settlementSymbol(mint),
        decimals: SOL_DECIMALS,
        inBaseUnits: usdcToTokenBaseUnits(remaining, price, SOL_DECIMALS),
        priceUsdScaled: price,
    };
};

/** A quote built and checked but not booked; `book` stores it and answers the API. */
export interface PreparedQuote<Needs> {
    mint: PublicKey;
    /** What a batch's joint funding check needs about this leg. */
    needs: Needs;
    /** `rentLamports` overrides the leg's own rent when a batch attributes a shared account elsewhere. */
    book: (
        intentId: string,
        rentLamports?: bigint | null,
    ) => Promise<QuoteResponseDto>;
}

export interface MainnetPricing {
    symbol: string | null;
    decimals: number;
    priceUsdScaled: bigint;
    safety: SafetyLevel;
}

/** Live CoinGecko price plus the mint's on-chain decimals (Token or Token-2022) and safety. */
export const mainnetPricing = async (
    market: MarketService,
    mainnet: MainnetConnection,
    safety: TokenSafetyService,
    mint: PublicKey,
): Promise<MainnetPricing> => {
    const [priceUsdScaled, decimals, assessed] = await Promise.all([
        usdPrice(market, mint.toBase58()),
        mainnet.run(async (c) => {
            const account = await c.getAccountInfo(mint);
            try {
                return unpackMint(mint, account, account?.owner).decimals;
            } catch (cause) {
                throw new PayError(PayErrorCode.VALIDATION, { cause });
            }
        }),
        safety.assess(mint.toBase58()),
    ]);
    return {
        symbol: settlementSymbol(mint) ?? assessed.info?.symbol ?? null,
        decimals,
        priceUsdScaled,
        safety: assessed.level,
    };
};
