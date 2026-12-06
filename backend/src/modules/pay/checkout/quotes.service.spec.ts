import { ConfigService } from '@nestjs/config';
import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair, PublicKey, Transaction } from '@solana/web3.js';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { QuoteRepo } from '../../../common/repos/quote.repo';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    SETTLEMENT_ASSET_SAFETY,
    SOL_FEE_HEADROOM_LAMPORTS,
    USDC_PRICE_USD_SCALED,
} from '../../../common/enums/checkout';
import { IntentStatus, Network } from '../../../../generated/prisma/enums';
import type { MarketService } from '../market/market.port';
import { SettlementService } from '../settlement/settlement.service';
import { ChainReader } from '../settlement/chain-reader.service';
import { FundingService } from './funding.service';
import { MainnetQuotesService } from './mainnet-quotes.service';
import { QuotesService } from './quotes.service';

const INTENT_ID = 'a0e5d0c8-0000-4000-8000-000000000001';
const QUOTE_TTL_MS = 60_000;
const SOL = NATIVE_MINT.toBase58();
const USDC = USDC_MINT[Network.DEVNET];
const SOL_AT_150 = 150n * 10n ** 12n;
const owner = Keypair.generate().publicKey;
const BLOCKHASH = Keypair.generate().publicKey.toBase58();
const MAINNET_QUOTE = { quoteId: 'mainnet-quote' };

const intent = (data: Record<string, unknown> = {}) => ({
    network: Network.DEVNET,
    status: IntentStatus.PARTIAL,
    destination: Keypair.generate().publicKey.toBase58(),
    usdcTargetMinor: 16_129_033n,
    usdcReceivedMinor: 6_129_033n,
    ...data,
});

const setup = ({
    row = intent(),
    tokenPrices = jest.fn().mockResolvedValue({ [SOL]: SOL_AT_150 }),
    balance = 10n ** 18n,
}: {
    row?: Record<string, unknown> | null;
    tokenPrices?: jest.Mock;
    balance?: bigint;
} = {}) => {
    const create = jest.fn((p: { data: { expiresAt: Date } }) =>
        Promise.resolve({ id: 'quote-1', expiresAt: p.data.expiresAt }),
    );
    const settlement = {
        balanceOf: jest.fn().mockResolvedValue(balance),
        hasTokenAccount: jest.fn().mockResolvedValue(true),
        rentExemptMinimum: jest.fn().mockResolvedValue(890_880n),
        buildDevnetTransfer: jest.fn().mockResolvedValue({
            transaction: new Transaction({
                feePayer: owner,
                blockhash: BLOCKHASH,
                lastValidBlockHeight: 99,
            }),
            blockhash: BLOCKHASH,
            lastValidBlockHeight: 99,
        }),
    };
    const mainnet = { create: jest.fn().mockResolvedValue(MAINNET_QUOTE) };
    const service = new QuotesService(
        {
            findUnique: jest.fn().mockResolvedValue(row),
        } as unknown as InvoiceRepo,
        { create } as unknown as QuoteRepo,
        settlement as unknown as SettlementService,
        new FundingService(settlement as unknown as ChainReader),
        { fxRates: jest.fn(), tokenPrices } satisfies MarketService,
        { getOrThrow: () => QUOTE_TTL_MS } as unknown as ConfigService,
        mainnet as unknown as MainnetQuotesService,
    );
    return { service, create, settlement, tokenPrices, mainnet };
};

const quote = (service: QuotesService, mint = USDC) =>
    service.create(INTENT_ID, { owner: owner.toBase58(), mint });

describe('QuotesService.create', () => {
    it('quotes USDC at exactly the remaining amount, at par', async () => {
        const { service, create, settlement } = setup();
        const result = await quote(service);
        expect(result).toMatchObject({
            quoteId: 'quote-1',
            mint: USDC,
            inBaseUnits: '10000000',
            outUsdcMinor: '10000000',
        });
        expect(
            Buffer.from(result.transaction, 'base64').length,
        ).toBeGreaterThan(0);
        expect(create.mock.calls[0][0].data).toMatchObject({
            owner: owner.toBase58(),
            decimals: 6,
            inBaseUnits: 10_000_000n,
            priceUsdScaled: USDC_PRICE_USD_SCALED,
            safety: SETTLEMENT_ASSET_SAFETY,
            blockhash: BLOCKHASH,
            lastValidBlockHeight: 99n,
        });
        const [[{ reference }]] = settlement.buildDevnetTransfer.mock.calls as [
            [{ reference: PublicKey }],
        ];
        expect(create.mock.calls[0][0].data).toMatchObject({
            reference: reference.toBase58(),
        });
    });

    it('prices SOL at the mainnet rate and rounds up for the vendor', async () => {
        const { service, tokenPrices } = setup();
        // 10 USDC at $150 = 0.0666… SOL → 66_666_667 lamports
        await expect(quote(service, SOL)).resolves.toMatchObject({
            inBaseUnits: '66666667',
        });
        expect(tokenPrices).toHaveBeenCalledWith([SOL]);
    });

    it.each([IntentStatus.PAID, IntentStatus.EXPIRED, IntentStatus.CANCELLED])(
        'refuses a %s intent as not payable',
        async (status) => {
            const { service } = setup({ row: intent({ status }) });
            await expect(quote(service)).rejects.toMatchObject({
                code: PayErrorCode.INVOICE_NOT_PAYABLE,
            });
        },
    );

    it('refuses an intent with nothing left to pay', async () => {
        const { service } = setup({
            row: intent({ usdcReceivedMinor: 16_129_033n }),
        });
        await expect(quote(service)).rejects.toMatchObject({
            code: PayErrorCode.INVOICE_NOT_PAYABLE,
        });
    });

    it.each<[string, jest.Mock]>([
        ['null', jest.fn().mockResolvedValue({ [SOL]: null })],
        ['missing', jest.fn().mockResolvedValue({})],
        ['failing', jest.fn().mockRejectedValue(new Error('coingecko down'))],
    ])(
        'refuses SOL with PRICE_UNAVAILABLE when the price is %s',
        async (_, tokenPrices) => {
            const { service, create } = setup({ tokenPrices });
            await expect(quote(service, SOL)).rejects.toMatchObject({
                code: PayErrorCode.PRICE_UNAVAILABLE,
            });
            expect(create).not.toHaveBeenCalled();
        },
    );

    it('keeps fee headroom on top of a SOL amount', async () => {
        const { service } = setup({
            balance: 66_666_667n + SOL_FEE_HEADROOM_LAMPORTS - 1n,
        });
        await expect(quote(service, SOL)).rejects.toMatchObject({
            code: PayErrorCode.INSUFFICIENT_BALANCE,
        });
    });

    it('refuses a USDC balance below the remaining amount', async () => {
        const { service } = setup({ balance: 9_999_999n });
        await expect(quote(service)).rejects.toMatchObject({
            code: PayErrorCode.INSUFFICIENT_BALANCE,
        });
    });

    it.each([
        ['an unsupported mint', Keypair.generate().publicKey.toBase58()],
        ['a malformed mint', 'not-a-key'],
    ])('refuses %s with VALIDATION', async (_, mint) => {
        const { service } = setup();
        await expect(quote(service, mint)).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
    });

    it('hands mainnet intents to the mainnet quote path with what remains', async () => {
        const row = intent({ network: Network.MAINNET });
        const { service, mainnet, settlement } = setup({ row });

        await expect(quote(service, SOL)).resolves.toBe(MAINNET_QUOTE);

        expect(mainnet.create).toHaveBeenCalledWith(
            INTENT_ID,
            row.destination,
            owner,
            NATIVE_MINT,
            10_000_000n,
        );
        expect(settlement.buildDevnetTransfer).not.toHaveBeenCalled();
    });

    it('checks payability before handing a mainnet intent over', async () => {
        const { service, mainnet } = setup({
            row: intent({
                network: Network.MAINNET,
                status: IntentStatus.PAID,
            }),
        });
        await expect(quote(service)).rejects.toMatchObject({
            code: PayErrorCode.INVOICE_NOT_PAYABLE,
        });
        expect(mainnet.create).not.toHaveBeenCalled();
    });

    it('returns NOT_FOUND for an unknown intent', async () => {
        const { service } = setup({ row: null });
        await expect(quote(service)).rejects.toMatchObject({
            code: PayErrorCode.NOT_FOUND,
        });
    });
});
