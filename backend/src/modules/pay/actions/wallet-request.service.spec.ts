import type { ConfigService } from '@nestjs/config';
import { NATIVE_MINT } from '@solana/spl-token';
import {
    IntentStatus,
    Network,
    PaymentStatus,
} from '../../../../generated/prisma/enums';
import type { CacheService } from '../../../common/cache/cache.service';
import type { InvoiceRepo } from '../../../common/repos/invoice.repo';
import type { PaymentRepo } from '../../../common/repos/payment.repo';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import { WALLET_REQUEST_MAX_OPEN } from '../../../common/enums/actions';
import type { QuotesService } from '../checkout/quotes.service';
import { WalletRequestService } from './wallet-request.service';

const ID = '3f2b7c1e-0000-4000-8000-000000000001';
const WINDOW_MS = 120_000;
const USDC = USDC_MINT[Network.DEVNET];

const invoice = (data: Record<string, unknown> = {}) => ({
    id: ID,
    network: Network.DEVNET,
    status: IntentStatus.OPEN,
    usdcTargetMinor: 16_000_000n,
    usdcReceivedMinor: 0n,
    ...data,
});

interface SetupOptions {
    network?: Network | null;
    open?: number;
    cacheDown?: boolean;
}

const setup = ({
    network = Network.DEVNET,
    open = 0,
    cacheDown = false,
}: SetupOptions = {}) => {
    const findUnique = jest
        .fn()
        .mockResolvedValue(network && invoice({ network }));
    const create = jest.fn().mockResolvedValue({ id: 'payment-1' });
    const findMany = jest
        .fn()
        .mockResolvedValue(Array.from({ length: open }, (_, i) => ({ id: i })));
    const quote = jest.fn().mockImplementation(() =>
        Promise.resolve({
            quoteId: `quote-${quote.mock.calls.length}`,
            inBaseUnits: '125000000',
            outUsdcMinor: '16000000',
            expiresAt: new Date(Date.now() + 60_000),
            transaction: `BASE64TX-${quote.mock.calls.length}`,
        }),
    );
    const store = new Map<string, unknown>();
    const cache = {
        getJson: jest.fn((key: string) =>
            cacheDown
                ? Promise.reject(new Error('redis down'))
                : Promise.resolve(store.get(key) ?? null),
        ),
        setJson: jest.fn((key: string, value: unknown) => {
            if (cacheDown) return Promise.reject(new Error('redis down'));
            store.set(key, value);
            return Promise.resolve();
        }),
    };
    const service = new WalletRequestService(
        { findUnique } as unknown as InvoiceRepo,
        { create, findMany } as unknown as PaymentRepo,
        { create: quote } as unknown as QuotesService,
        cache as unknown as CacheService,
        { getOrThrow: () => WINDOW_MS } as unknown as ConfigService,
    );
    return { service, create, findMany, findUnique, quote };
};

describe('WalletRequestService.build', () => {
    it('quotes, then records a signature-less PENDING payment for the verifier', async () => {
        const { service, create, quote } = setup();
        const result = await service.build(ID, 'buyer', USDC);

        expect(quote).toHaveBeenCalledWith(ID, { owner: 'buyer', mint: USDC });
        expect(create).toHaveBeenCalledWith({
            data: {
                intentId: ID,
                quoteId: 'quote-1',
                payer: 'buyer',
                inBaseUnits: 125_000_000n,
            },
            select: { id: true },
        });
        expect(result.transaction).toBe('BASE64TX-1');
    });

    it('defaults to SOL on devnet and USDC on mainnet', async () => {
        const devnet = setup({ network: Network.DEVNET });
        await devnet.service.build(ID, 'buyer', undefined);
        expect(devnet.quote).toHaveBeenCalledWith(
            ID,
            expect.objectContaining({ mint: NATIVE_MINT.toBase58() }),
        );

        const mainnet = setup({ network: Network.MAINNET });
        await mainnet.service.build(ID, 'buyer', undefined);
        expect(mainnet.quote).toHaveBeenCalledWith(
            ID,
            expect.objectContaining({ mint: USDC_MINT[Network.MAINNET] }),
        );
    });

    it('reuses the live quote for the same buyer and token: no new quote, no new row', async () => {
        const { service, create, quote } = setup();
        await service.build(ID, 'buyer', USDC);

        const again = await service.build(ID, 'buyer', USDC);

        expect(again.transaction).toBe('BASE64TX-1');
        expect(quote).toHaveBeenCalledTimes(1);
        expect(create).toHaveBeenCalledTimes(1);
    });

    it('quotes afresh for another buyer, another token, or a changed amount', async () => {
        const { service, quote, findUnique } = setup();
        await service.build(ID, 'buyer', USDC);
        await service.build(ID, 'other', USDC);
        await service.build(ID, 'buyer', NATIVE_MINT.toBase58());
        findUnique.mockResolvedValue(
            invoice({ usdcReceivedMinor: 6_000_000n }),
        );
        await service.build(ID, 'buyer', USDC);

        expect(quote).toHaveBeenCalledTimes(4);
    });

    it('never reuses a quote once the invoice is no longer payable', async () => {
        const { service, quote, findUnique } = setup();
        await service.build(ID, 'buyer', USDC);
        findUnique.mockResolvedValue(invoice({ status: IntentStatus.EXPIRED }));

        await service.build(ID, 'buyer', USDC);

        expect(quote).toHaveBeenCalledTimes(2);
    });

    it('refuses a new request while the invoice holds the maximum open ones', async () => {
        const { service, quote, create, findMany } = setup({
            open: WALLET_REQUEST_MAX_OPEN,
        });

        await expect(service.build(ID, 'buyer', USDC)).rejects.toMatchObject({
            code: PayErrorCode.RATE_LIMITED,
        });
        expect(quote).not.toHaveBeenCalled();
        expect(create).not.toHaveBeenCalled();
        const [[args]] = findMany.mock.calls as [
            [{ where: Record<string, unknown>; take: number }],
        ];
        expect(args.where).toMatchObject({
            intentId: ID,
            status: PaymentStatus.PENDING,
            signature: null,
        });
        expect(args.take).toBe(WALLET_REQUEST_MAX_OPEN);
    });

    it('still serves the request when the cache is down', async () => {
        const { service, quote } = setup({ cacheDown: true });
        await expect(service.build(ID, 'buyer', USDC)).resolves.toMatchObject({
            transaction: 'BASE64TX-1',
        });
        expect(quote).toHaveBeenCalledTimes(1);
    });

    it('records nothing when the quote fails', async () => {
        const { service, create, quote } = setup();
        quote.mockRejectedValue(new Error('PRICE_UNAVAILABLE'));
        await expect(service.build(ID, 'buyer', undefined)).rejects.toThrow();
        expect(create).not.toHaveBeenCalled();
    });

    it('answers NOT_FOUND for an unknown invoice', async () => {
        const { service } = setup({ network: null });
        await expect(
            service.build(ID, 'buyer', undefined),
        ).rejects.toMatchObject({ code: PayErrorCode.NOT_FOUND });
    });
});
