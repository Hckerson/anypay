import { ConfigService } from '@nestjs/config';
import { ACCOUNT_SIZE, NATIVE_MINT } from '@solana/spl-token';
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
import type { RelayerService } from '../settlement/relayer.service';
import type { SponsoredBuilder } from '../settlement/sponsored.builder';
import { messageHash } from '../settlement/message-hash';
import { DevnetQuotesService } from './devnet-quotes.service';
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
const relayerKey = Keypair.generate().publicKey;
const REIMBURSEMENT = 2_200n;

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
    const relayer = {
        assertCanSponsor: jest.fn().mockResolvedValue(undefined),
        publicKey: jest.fn().mockReturnValue(relayerKey),
    };
    const sponsoredTx = new Transaction({
        feePayer: relayerKey,
        blockhash: BLOCKHASH,
        lastValidBlockHeight: 99,
    });
    const sponsored = {
        buildDevnet: jest.fn().mockResolvedValue({
            transaction: sponsoredTx,
            blockhash: BLOCKHASH,
            lastValidBlockHeight: 99,
            inBaseUnits: 10_000_000n + REIMBURSEMENT,
            reimbursementUsdcMinor: REIMBURSEMENT,
            relayerAllowanceLamports: 2_049_280n,
            createsAccounts: true,
        }),
    };
    const market = { fxRates: jest.fn(), tokenPrices } satisfies MarketService;
    const devnet = new DevnetQuotesService(
        { create } as unknown as QuoteRepo,
        settlement as unknown as SettlementService,
        sponsored as unknown as SponsoredBuilder,
        new FundingService(settlement as unknown as ChainReader),
        market,
        { getOrThrow: () => QUOTE_TTL_MS } as unknown as ConfigService,
    );
    const service = new QuotesService(
        {
            findUnique: jest.fn().mockResolvedValue(row),
        } as unknown as InvoiceRepo,
        market,
        relayer as unknown as RelayerService,
        mainnet as unknown as MainnetQuotesService,
        devnet,
    );
    return {
        service,
        create,
        settlement,
        tokenPrices,
        mainnet,
        relayer,
        sponsored,
        sponsoredTx,
    };
};

const quote = (service: QuotesService, mint = USDC, sponsored?: boolean) =>
    service.create(INTENT_ID, { owner: owner.toBase58(), mint, sponsored });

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
            symbol: 'USDC',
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
            undefined,
        );
        expect(settlement.buildDevnetTransfer).not.toHaveBeenCalled();
    });

    it('answers a pay-your-own-fee quote as not sponsored', async () => {
        const { service } = setup();
        await expect(quote(service)).resolves.toMatchObject({
            sponsored: false,
            reimbursementUsdcMinor: null,
            createsAccounts: false,
            rentLamports: '0',
        });
    });

    it("devnet USDC: states the rent of the vendor's missing USDC account", async () => {
        const { service, settlement } = setup();
        settlement.hasTokenAccount.mockResolvedValue(false);
        settlement.rentExemptMinimum.mockImplementation((space: number) =>
            Promise.resolve(space === ACCOUNT_SIZE ? 2_039_280n : 890_880n),
        );

        await expect(quote(service)).resolves.toMatchObject({
            sponsored: false,
            rentLamports: '2039280',
        });
    });

    it('devnet SOL creates no token account: rent "0"', async () => {
        const { service, settlement } = setup();
        settlement.hasTokenAccount.mockResolvedValue(false);

        await expect(quote(service, SOL)).resolves.toMatchObject({
            rentLamports: '0',
        });
    });

    describe('sponsored (zero SOL)', () => {
        it("gates on the relayer, then passes its key and CoinGecko's SOL rate to the mainnet path", async () => {
            const row = intent({ network: Network.MAINNET });
            const { service, mainnet, relayer } = setup({ row });

            await quote(service, USDC_MINT[Network.MAINNET], true);

            expect(relayer.assertCanSponsor).toHaveBeenCalledWith(
                Network.MAINNET,
                owner.toBase58(),
                1,
            );
            expect(mainnet.create).toHaveBeenCalledWith(
                INTENT_ID,
                row.destination,
                owner,
                expect.anything(),
                10_000_000n,
                { relayer: relayerKey, solPriceUsdScaled: SOL_AT_150 },
            );
        });

        it('devnet: books the sponsored transfer with its message hash and repayment', async () => {
            const { service, create, sponsored, sponsoredTx, settlement } =
                setup();

            const result = await quote(service, USDC, true);

            expect(sponsored.buildDevnet).toHaveBeenCalledWith(
                expect.objectContaining({
                    owner: owner.toBase58(),
                    inputMint: USDC,
                    outUsdcMinor: 10_000_000n,
                    relayer: relayerKey,
                    solPriceUsdScaled: SOL_AT_150,
                }),
            );
            expect(settlement.buildDevnetTransfer).not.toHaveBeenCalled();
            expect(create.mock.calls[0][0].data).toMatchObject({
                inBaseUnits: 10_000_000n + REIMBURSEMENT,
                outUsdcMinor: 10_000_000n,
                messageHash: messageHash(sponsoredTx),
                relayerAllowanceLamports: 2_049_280n,
            });
            expect(result).toMatchObject({
                sponsored: true,
                reimbursementUsdcMinor: REIMBURSEMENT.toString(),
                inBaseUnits: (10_000_000n + REIMBURSEMENT).toString(),
                createsAccounts: true,
                rentLamports: null,
            });
        });

        it('books nothing when the relayer refuses', async () => {
            const { service, create, relayer, sponsored } = setup();
            relayer.assertCanSponsor.mockRejectedValue(
                Object.assign(new Error('off'), {
                    code: PayErrorCode.SPONSOR_UNAVAILABLE,
                }),
            );

            await expect(quote(service, USDC, true)).rejects.toMatchObject({
                code: PayErrorCode.SPONSOR_UNAVAILABLE,
            });
            expect(sponsored.buildDevnet).not.toHaveBeenCalled();
            expect(create).not.toHaveBeenCalled();
        });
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
