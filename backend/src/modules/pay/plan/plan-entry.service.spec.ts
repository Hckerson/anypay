import { Keypair } from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { FieldErrorReason } from '../../../common/enums/validation';
import { PayError } from '../../../common/errors/pay.error';
import type { InvoiceRepo } from '../../../common/repos/invoice.repo';
import {
    FiatCurrency,
    IntentStatus,
    Network,
} from '../../../../generated/prisma/enums';
import type { MarketDataService } from '../market/market.port';
import { PlanEntryService } from './plan-entry.service';
import type { PlanRequest, PlanService } from './plan.service';

const wallet = Keypair.generate().publicKey.toBase58();
const vendor = Keypair.generate().publicKey.toBase58();

const setup = (intent: Record<string, unknown> | null = null) => {
    const plan = jest
        .fn<Promise<unknown>, [PlanRequest]>()
        .mockResolvedValue({ payable: true });
    const service = new PlanEntryService(
        {
            findUnique: jest.fn().mockResolvedValue(intent),
        } as unknown as InvoiceRepo,
        {
            walletBalances: jest.fn().mockResolvedValue([]),
            fxRates: jest.fn().mockResolvedValue({
                NGN: 1_500_000_000n,
                USD: 1_000_000n,
                EUR: 900_000n,
                GBP: 800_000n,
            }),
        } as unknown as MarketDataService,
        { plan } as unknown as PlanService,
    );
    return { service, plan };
};

const invoice = {
    network: Network.MAINNET,
    status: IntentStatus.OPEN,
    destination: vendor,
    usdcTargetMinor: 5_000_000n,
    usdcReceivedMinor: 1_000_000n,
};

const codeOf = (p: Promise<unknown>) =>
    p.then(
        () => 'ok',
        (e: unknown) => (e as PayError).code,
    );

describe('PlanEntryService', () => {
    it('prices a preview bill at the live rate, rounding the USDC up', async () => {
        const { service, plan } = setup();

        await service.preview({
            address: wallet,
            fiatCurrency: FiatCurrency.NGN,
            fiatMinor: '2500000',
        });

        // ₦25,000 at ₦1,500/USDC = 16.666667 USDC (ceil, in the vendor's favour).
        expect(plan).toHaveBeenCalledWith(
            expect.objectContaining({
                targetUsdcMinor: 16_666_667n,
                vendor: null,
                sponsored: false,
            }),
        );
    });

    it('refuses a preview bill outside the invoice limits, naming the field', async () => {
        const error = (await setup()
            .service.preview({
                address: wallet,
                fiatCurrency: FiatCurrency.USD,
                fiatMinor: '1',
            })
            .catch((e: unknown) => e)) as PayError;

        expect(error.code).toBe(PayErrorCode.VALIDATION);
        expect(error.fields).toEqual([
            { field: 'fiatMinor', reason: FieldErrorReason.BELOW_MIN },
        ]);
    });

    it("plans an invoice's remaining USDC to its vendor", async () => {
        const { service, plan } = setup(invoice);

        await service.forInvoice('id', { owner: wallet, sponsored: true });

        expect(plan).toHaveBeenCalledWith(
            expect.objectContaining({
                targetUsdcMinor: 4_000_000n,
                sponsored: true,
            }),
        );
        expect(plan.mock.calls[0][0].vendor?.toBase58()).toBe(vendor);
    });

    it.each([
        ['a missing invoice', null, PayErrorCode.NOT_FOUND],
        [
            'a paid invoice',
            { ...invoice, status: IntentStatus.PAID },
            PayErrorCode.INVOICE_NOT_PAYABLE,
        ],
        [
            'a devnet invoice (dust swaps run on mainnet)',
            { ...invoice, network: Network.DEVNET },
            PayErrorCode.VALIDATION,
        ],
    ])('refuses %s', async (_, intent, code) => {
        expect(
            await codeOf(
                setup(intent).service.forInvoice('id', { owner: wallet }),
            ),
        ).toBe(code);
    });
});
