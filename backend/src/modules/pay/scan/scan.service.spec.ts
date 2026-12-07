import { Keypair } from '@solana/web3.js';
import { IntentStatus, Network } from '../../../../generated/prisma/enums';
import type { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { ExcludedReason, SafetyLevel } from '../../../common/enums/market';
import type { TokenSafetyService } from '../market/token-safety.service';
import type { WalletHolding } from '../market/market.port';
import type { HoldingsService } from './holdings.service';
import type { TokenCostService } from './token-cost.service';
import { ScanService } from './scan.service';

const OWNER = Keypair.generate().publicKey.toBase58();
const INTENT = '3f2b7c1e-0000-4000-8000-000000000001';
const PRICE_1_USD = 10n ** 12n;

const holding = (
    mint: string,
    balanceUsd: bigint,
    priced = true,
): WalletHolding => ({
    mint,
    symbol: mint.toUpperCase(),
    name: mint,
    decimals: 6,
    balanceBaseUnits: balanceUsd * 1_000_000n,
    market: priced
        ? {
              priceUsdScaled: PRICE_1_USD,
              change24hBps: 0,
              reserveUsdMicro: null,
          }
        : null,
});

interface SetupOptions {
    held?: WalletHolding[];
    status?: IntentStatus;
    safety?: (mint: string) => SafetyLevel;
    cost?: (
        mint: string,
    ) => Promise<{ inBaseUnits: bigint; premiumBps: number }>;
}

const setup = ({
    held = [],
    status = IntentStatus.OPEN,
    safety = (mint: string) =>
        mint === 'risky' ? SafetyLevel.RISKY : SafetyLevel.SAFE,
    cost = (
        mint: string,
    ): Promise<{ inBaseUnits: bigint; premiumBps: number }> =>
        mint === 'noroute'
            ? Promise.reject(new PayError(PayErrorCode.ROUTE_UNAVAILABLE))
            : Promise.resolve({
                  inBaseUnits: 1n,
                  premiumBps: mint === 'pricey' ? 400 : 50,
              }),
}: SetupOptions = {}) => {
    const repo = {
        findUnique: jest.fn().mockResolvedValue({
            network: Network.MAINNET,
            status,
            usdcTargetMinor: 20_000_000n,
            usdcReceivedMinor: 0n,
        }),
    } as unknown as InvoiceRepo;
    const holdings = {
        of: jest.fn().mockResolvedValue(held),
    } as unknown as HoldingsService;
    const assess = jest.fn((mint: string) =>
        Promise.resolve({
            level: safety(mint),
            reasons: [],
            rulesVersion: 1,
            info: null,
        }),
    );
    const costFn = jest.fn((input: { mint: string }) => cost(input.mint));
    const costs = {
        cost: costFn,
        isUnroutable: (e: unknown) =>
            e instanceof PayError && e.code === PayErrorCode.ROUTE_UNAVAILABLE,
    } as unknown as TokenCostService;
    const service = new ScanService(
        repo,
        holdings,
        { assess } as unknown as TokenSafetyService,
        costs,
    );
    return { service, assess, costFn };
};

describe('ScanService.scan', () => {
    it('ranks covering, safe, cheap tokens first and explains exclusions', async () => {
        const { service } = setup({
            held: [
                holding('pricey', 100n),
                holding('cheap', 30n),
                holding('risky', 500n),
                holding('small', 5n),
                holding('unpriced', 50n, false),
                holding('noroute', 80n),
            ],
        });
        const result = await service.scan(INTENT, { owner: OWNER });

        expect(result.options.map((o) => o.mint)).toEqual([
            'cheap',
            'pricey',
            'risky',
            'small',
        ]);
        expect(result.options[0]).toMatchObject({
            covers: true,
            premiumBps: 50,
        });
        expect(result.options[3]).toMatchObject({
            covers: false,
            premiumBps: null,
        });
        expect(result.suggestedIndex).toBe(0);
        expect(result.excluded.map((e) => [e.mint, e.reason])).toEqual([
            ['unpriced', ExcludedReason.NO_PRICE],
            ['noroute', ExcludedReason.NO_ROUTE],
        ]);
        expect(result.remainingUsdcMinor).toBe('20000000');
    });

    it('spends the detail budget on the top 8 by value, covering tokens first', async () => {
        const held = Array.from({ length: 12 }, (_, i) =>
            holding(`t${i}`, BigInt(10 + i * 10)),
        );
        const { service, assess, costFn } = setup({ held });
        const result = await service.scan(INTENT, { owner: OWNER });

        expect(assess).toHaveBeenCalledTimes(8);
        expect(costFn).toHaveBeenCalledTimes(8);
        const unchecked = result.options.filter((o) => o.safety === null);
        expect(unchecked.map((o) => o.mint).sort()).toEqual([
            't0',
            't1',
            't2',
            't3',
        ]);
    });

    it('refuses invoices that are not payable', async () => {
        const { service } = setup({ status: IntentStatus.PAID });
        await expect(
            service.scan(INTENT, { owner: OWNER }),
        ).rejects.toMatchObject({
            code: PayErrorCode.INVOICE_NOT_PAYABLE,
        });
    });

    it('rejects an owner that is not a public key', async () => {
        const { service } = setup();
        await expect(
            service.scan(INTENT, { owner: 'nope' }),
        ).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
    });
});
