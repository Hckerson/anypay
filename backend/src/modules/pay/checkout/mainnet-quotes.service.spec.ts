import { ConfigService } from '@nestjs/config';
import { MINT_SIZE, MintLayout, TOKEN_PROGRAM_ID } from '@solana/spl-token';
import {
    Keypair,
    PublicKey,
    TransactionMessage,
    VersionedTransaction,
} from '@solana/web3.js';
import { QuoteRepo } from '../../../common/repos/quote.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    SETTLEMENT_ASSET_SAFETY,
    USDC_PRICE_USD_SCALED,
} from '../../../common/enums/checkout';
import { SafetyLevel } from '../../../../generated/prisma/enums';
import type { TokenSafetyService } from '../market/token-safety.service';
import type { MarketService } from '../market/market.port';
import type { MainnetConnection } from '../settlement/mainnet-connection';
import type {
    MainnetPayment,
    MainnetSwapBuilder,
} from '../settlement/mainnet-swap.builder';
import type { MainnetFundingService } from './mainnet-funding.service';
import { MainnetQuotesService } from './mainnet-quotes.service';

const INTENT_ID = 'a0e5d0c8-0000-4000-8000-000000000001';
const owner = Keypair.generate().publicKey;
const VENDOR = Keypair.generate().publicKey.toBase58();
const BONK = new PublicKey('DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263');
const USDC = new PublicKey(USDC_MINT.MAINNET);
const BLOCKHASH = Keypair.generate().publicKey.toBase58();
const REMAINING = 10_000_000n; // $10
// 5-decimal token at $0.00002: 55,000,000,000 base units cost $11, a 1000 bps premium.
const BONK_DECIMALS = 5;
const BONK_PRICE = 20_000_000n; // 0.00002 × 10^12
const BONK_IN = 55_000_000_000n;

const mintAccount = (decimals: number) => {
    const data = Buffer.alloc(MINT_SIZE);
    MintLayout.encode(
        {
            mintAuthorityOption: 0,
            mintAuthority: PublicKey.default,
            supply: 0n,
            decimals,
            isInitialized: true,
            freezeAuthorityOption: 0,
            freezeAuthority: PublicKey.default,
        },
        data,
    );
    return { data, owner: TOKEN_PROGRAM_ID, lamports: 1, executable: false };
};

const payment = (data: Partial<MainnetPayment> = {}): MainnetPayment => ({
    transaction: new VersionedTransaction(
        new TransactionMessage({
            payerKey: owner,
            recentBlockhash: BLOCKHASH,
            instructions: [],
        }).compileToV0Message(),
    ),
    inBaseUnits: BONK_IN,
    minOutUsdcMinor: REMAINING,
    route: {
        router: 'jupiterz',
        swapType: 'rfq',
        priceImpactPct: '0',
        hops: [],
    },
    blockhash: BLOCKHASH,
    lastValidBlockHeight: 99,
    createdAtas: [],
    feeLamports: 5_000n,
    tipLamports: 0n,
    ...data,
});

interface SetupOptions {
    live?: boolean;
    built?: MainnetPayment;
    prices?: Record<string, bigint | null>;
    account?: ReturnType<typeof mintAccount> | null;
    fundable?: jest.Mock;
}

const setup = ({
    live = true,
    built = payment(),
    prices = { [BONK.toBase58()]: BONK_PRICE },
    account = mintAccount(BONK_DECIMALS),
    fundable = jest.fn().mockResolvedValue(undefined),
}: SetupOptions = {}) => {
    const create = jest.fn((p: { data: { expiresAt: Date } }) =>
        Promise.resolve({ id: 'quote-1', expiresAt: p.data.expiresAt }),
    );
    const buildMainnetPayment = jest.fn().mockResolvedValue(built);
    const tokenPrices = jest.fn().mockResolvedValue(prices);
    const getAccountInfo = jest.fn().mockResolvedValue(account);
    const env: Record<string, unknown> = {
        LIVE_ENABLED: live,
        SLIPPAGE_BPS: 100,
        QUOTE_TTL_MS: 60_000,
    };
    const service = new MainnetQuotesService(
        { create } as unknown as QuoteRepo,
        { buildMainnetPayment } as unknown as MainnetSwapBuilder,
        { assertMainnetFundable: fundable } as unknown as MainnetFundingService,
        { fxRates: jest.fn(), tokenPrices } satisfies MarketService,
        {
            run: (op: (c: unknown) => Promise<unknown>) =>
                op({ getAccountInfo }),
        } as unknown as MainnetConnection,
        { getOrThrow: (key: string) => env[key] } as unknown as ConfigService,
        {
            assess: jest.fn().mockResolvedValue({ level: SafetyLevel.CAUTION }),
        } as unknown as TokenSafetyService,
    );
    return {
        service,
        create,
        buildMainnetPayment,
        tokenPrices,
        getAccountInfo,
        fundable,
    };
};

const quote = (service: MainnetQuotesService, mint = BONK) =>
    service.create(INTENT_ID, VENDOR, owner, mint, REMAINING);

const persisted = (create: jest.Mock) =>
    (create.mock.calls as [[{ data: Record<string, unknown> }]])[0][0].data;

describe('MainnetQuotesService.create', () => {
    it('quotes a swap: builds, checks funding, then books price, premium and route', async () => {
        const { service, create, buildMainnetPayment, fundable } = setup();

        const response = await quote(service);

        const data = persisted(create);
        expect(buildMainnetPayment).toHaveBeenCalledWith({
            owner: owner.toBase58(),
            destinationWallet: VENDOR,
            inputMint: BONK.toBase58(),
            outUsdcMinor: REMAINING,
            reference: data.reference,
            slippageBps: 100,
        });
        expect(fundable).toHaveBeenCalledWith(
            owner,
            BONK,
            expect.objectContaining({ inBaseUnits: BONK_IN }),
        );
        expect(fundable.mock.invocationCallOrder[0]).toBeLessThan(
            create.mock.invocationCallOrder[0],
        );
        expect(data).toMatchObject({
            intentId: INTENT_ID,
            owner: owner.toBase58(),
            mint: BONK.toBase58(),
            decimals: BONK_DECIMALS,
            priceUsdScaled: BONK_PRICE,
            inBaseUnits: BONK_IN,
            outUsdcMinor: REMAINING,
            premiumBps: 1_000,
            safety: SafetyLevel.CAUTION,
            route: payment().route,
            blockhash: BLOCKHASH,
            lastValidBlockHeight: 99n,
        });
        expect(response).toMatchObject({
            quoteId: 'quote-1',
            inBaseUnits: BONK_IN.toString(),
            outUsdcMinor: REMAINING.toString(),
        });
        const tx = VersionedTransaction.deserialize(
            Buffer.from(response.transaction, 'base64'),
        );
        expect(tx.message.recentBlockhash).toBe(BLOCKHASH);
    });

    it('quotes USDC at par with no price lookup and no premium', async () => {
        const { service, create, tokenPrices, getAccountInfo } = setup({
            built: payment({ inBaseUnits: REMAINING, route: null }),
        });

        await quote(service, USDC);

        expect(tokenPrices).not.toHaveBeenCalled();
        expect(getAccountInfo).not.toHaveBeenCalled();
        expect(persisted(create)).toMatchObject({
            decimals: 6,
            priceUsdScaled: USDC_PRICE_USD_SCALED,
            inBaseUnits: REMAINING,
            premiumBps: 0,
            safety: SETTLEMENT_ASSET_SAFETY,
            route: undefined,
        });
    });

    it.each([
        [
            'LIVE_ENABLED is off',
            { live: false },
            PayErrorCode.INVOICE_NOT_PAYABLE,
        ],
        [
            'the token has no price',
            { prices: { [BONK.toBase58()]: null } },
            PayErrorCode.PRICE_UNAVAILABLE,
        ],
        [
            'the mint is not a token mint',
            { account: null },
            PayErrorCode.VALIDATION,
        ],
    ])('refuses before routing when %s', async (_label, options, code) => {
        const { service, buildMainnetPayment, create } = setup(options);

        await expect(quote(service)).rejects.toMatchObject({ code });
        expect(buildMainnetPayment).not.toHaveBeenCalled();
        expect(create).not.toHaveBeenCalled();
    });

    it('books nothing when the buyer cannot fund the payment', async () => {
        const { service, create } = setup({
            fundable: jest
                .fn()
                .mockRejectedValue(
                    new PayError(PayErrorCode.INSUFFICIENT_BALANCE),
                ),
        });

        await expect(quote(service)).rejects.toMatchObject({
            code: PayErrorCode.INSUFFICIENT_BALANCE,
        });
        expect(create).not.toHaveBeenCalled();
    });
});
