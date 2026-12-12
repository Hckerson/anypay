import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair, type PublicKey } from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { PLAN_SPONSORED_SOL_TEXT } from '../../../common/enums/plan';
import type { QuotesService } from '../checkout/quotes.service';
import type { MarketService } from '../market/market.port';
import type { ChainReader } from '../settlement/chain-reader.service';
import type { Sponsor } from '../settlement/sponsorship';
import { DEVNET_SOL, DEVNET_USDC, type DevnetLeg } from './devnet-pick';
import type { DevnetLegRunner } from './devnet-leg.runner';
import { DevnetPlanService } from './devnet-plan.service';

const owner = Keypair.generate().publicKey;
const vendor = Keypair.generate().publicKey;
const RENT = 890_880n;
/** $100 per SOL: 1 USDC minor = 10 lamports. */
const PRICE = 100n * 10n ** 12n;

const setup = (usdc: bigint, lamports: bigint, fail?: PayErrorCode) => {
    const chain = {
        balanceOf: jest.fn((wallet: PublicKey, mint: PublicKey) =>
            Promise.resolve(
                wallet.equals(vendor)
                    ? 1n
                    : mint.equals(NATIVE_MINT)
                      ? lamports
                      : usdc,
            ),
        ),
        rentExemptMinimum: jest.fn((space: number) =>
            Promise.resolve(space === 0 ? RENT : 2_039_280n),
        ),
        hasTokenAccount: jest.fn().mockResolvedValue(true),
    };
    const tokenPrices = jest.fn().mockResolvedValue({ [DEVNET_SOL]: PRICE });
    const sponsorFor = jest.fn().mockResolvedValue({
        relayer: Keypair.generate().publicKey,
        solPriceUsdScaled: PRICE,
    });
    const run = jest.fn(
        (
            _o: PublicKey,
            _v: PublicKey,
            legs: readonly DevnetLeg[],
            sponsor?: Sponsor,
        ) =>
            Promise.resolve(
                legs.map((l) => ({
                    ...l,
                    inBaseUnits: l.outUsdcMinor,
                    reimbursementUsdcMinor: sponsor ? 1n : null,
                    failure: fail ?? null,
                })),
            ),
    );
    const service = new DevnetPlanService(
        chain as unknown as ChainReader,
        { tokenPrices } as unknown as MarketService,
        { sponsorFor } as unknown as QuotesService,
        { run } as unknown as DevnetLegRunner,
    );
    const plan = (sponsored = false) =>
        service.plan({ owner, vendor, targetUsdcMinor: 4_000_000n, sponsored });
    return { plan, run, tokenPrices, sponsorFor };
};

const SOL = 1_000_000_000n;

describe('DevnetPlanService', () => {
    it('covers the bill with devnet USDC alone, without pricing SOL', async () => {
        const { plan, tokenPrices } = setup(5_000_000n, SOL);

        const res = await plan();

        expect(res.legs).toEqual([
            expect.objectContaining({
                mint: DEVNET_USDC,
                symbol: 'USDC',
                decimals: 6,
                outUsdcMinor: '4000000',
                inBaseUnits: '4000000',
                ok: true,
                failure: null,
            }),
        ]);
        expect(res).toMatchObject({
            payable: true,
            shortUsdcMinor: '0',
            targetUsdcMinor: '4000000',
            sponsored: false,
            dropped: [],
            skipped: [],
        });
        expect(tokenPrices).not.toHaveBeenCalled();
    });

    it('tops the USDC up with SOL at the live price', async () => {
        const { plan, run, tokenPrices } = setup(1_000_000n, SOL);

        const res = await plan();

        expect(tokenPrices).toHaveBeenCalledWith([DEVNET_SOL]);
        expect(run.mock.calls[0][2]).toEqual([
            { mint: DEVNET_USDC, outUsdcMinor: 1_000_000n },
            { mint: DEVNET_SOL, outUsdcMinor: 3_000_000n },
        ]);
        expect(res.legs.map((l) => [l.symbol, l.decimals])).toEqual([
            ['USDC', 6],
            ['SOL', 9],
        ]);
        expect(res.payable).toBe(true);
    });

    it('is not payable when short, or when a leg fails its real build', async () => {
        const short = await setup(1_000_000n, RENT + 20_000_000n).plan();
        expect(short.payable).toBe(false);
        expect(BigInt(short.shortUsdcMinor)).toBeGreaterThan(0n);

        const failed = await setup(
            5_000_000n,
            SOL,
            PayErrorCode.INSUFFICIENT_BALANCE,
        ).plan();
        expect(failed.payable).toBe(false);
        expect(failed.legs[0]).toMatchObject({
            ok: false,
            failure: PayErrorCode.INSUFFICIENT_BALANCE,
        });
    });

    it('sponsored: plans USDC only and says why SOL was left out', async () => {
        const { plan, run, sponsorFor } = setup(1_000_000n, SOL);

        const res = await plan(true);

        expect(sponsorFor).toHaveBeenCalledWith('DEVNET', owner);
        expect(run.mock.calls[0][2].map((l) => l.mint)).toEqual([DEVNET_USDC]);
        expect(res.sponsored).toBe(true);
        expect(res.legs[0].reimbursementUsdcMinor).toBe('1');
        expect(res.payable).toBe(false);
        expect(res.dropped).toEqual([
            {
                mint: DEVNET_SOL,
                symbol: 'SOL',
                failure: PayErrorCode.VALIDATION,
                failureText: PLAN_SPONSORED_SOL_TEXT,
            },
        ]);
    });

    it('sponsored and covered by USDC: nothing is dropped', async () => {
        const res = await setup(5_000_000n, SOL).plan(true);

        expect(res.payable).toBe(true);
        expect(res.dropped).toEqual([]);
    });
});
