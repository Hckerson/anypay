import { NATIVE_MINT } from '@solana/spl-token';
import { Network } from '../../../../generated/prisma/enums';
import type { InvoiceRepo } from '../../../common/repos/invoice.repo';
import type { PaymentRepo } from '../../../common/repos/payment.repo';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import type { QuotesService } from '../checkout/quotes.service';
import { WalletRequestService } from './wallet-request.service';

const ID = '3f2b7c1e-0000-4000-8000-000000000001';

const setup = (network: Network | null = Network.DEVNET) => {
    const findUnique = jest
        .fn()
        .mockResolvedValue(network && { id: ID, network });
    const create = jest.fn().mockResolvedValue({ id: 'payment-1' });
    const quote = jest.fn().mockResolvedValue({
        quoteId: 'quote-1',
        inBaseUnits: '125000000',
        transaction: 'BASE64TX',
    });
    const service = new WalletRequestService(
        { findUnique } as unknown as InvoiceRepo,
        { create } as unknown as PaymentRepo,
        { create: quote } as unknown as QuotesService,
    );
    return { service, create, quote };
};

describe('WalletRequestService.build', () => {
    it('quotes, then records a signature-less PENDING payment for the verifier', async () => {
        const { service, create, quote } = setup();
        const result = await service.build(
            ID,
            'buyer',
            USDC_MINT[Network.DEVNET],
        );

        expect(quote).toHaveBeenCalledWith(ID, {
            owner: 'buyer',
            mint: USDC_MINT[Network.DEVNET],
        });
        expect(create).toHaveBeenCalledWith({
            data: {
                intentId: ID,
                quoteId: 'quote-1',
                payer: 'buyer',
                inBaseUnits: 125_000_000n,
            },
            select: { id: true },
        });
        expect(result.transaction).toBe('BASE64TX');
    });

    it('defaults to SOL on devnet and USDC on mainnet', async () => {
        const devnet = setup(Network.DEVNET);
        await devnet.service.build(ID, 'buyer', undefined);
        expect(devnet.quote).toHaveBeenCalledWith(
            ID,
            expect.objectContaining({ mint: NATIVE_MINT.toBase58() }),
        );

        const mainnet = setup(Network.MAINNET);
        await mainnet.service.build(ID, 'buyer', undefined);
        expect(mainnet.quote).toHaveBeenCalledWith(
            ID,
            expect.objectContaining({ mint: USDC_MINT[Network.MAINNET] }),
        );
    });

    it('records nothing when the quote fails', async () => {
        const { service, create, quote } = setup();
        quote.mockRejectedValue(new Error('PRICE_UNAVAILABLE'));
        await expect(service.build(ID, 'buyer', undefined)).rejects.toThrow();
        expect(create).not.toHaveBeenCalled();
    });

    it('answers NOT_FOUND for an unknown invoice', async () => {
        const { service } = setup(null);
        await expect(
            service.build(ID, 'buyer', undefined),
        ).rejects.toMatchObject({
            code: PayErrorCode.NOT_FOUND,
        });
    });
});
