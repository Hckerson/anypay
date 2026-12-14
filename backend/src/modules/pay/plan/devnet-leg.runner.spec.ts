import { Keypair, type PublicKey } from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { PayError } from '../../../common/errors/pay.error';
import type { BatchFundingService } from '../checkout/batch-funding.service';
import type { DevnetQuotesService } from '../checkout/devnet-quotes.service';
import type { Sponsor } from '../settlement/sponsorship';
import { DevnetLegRunner } from './devnet-leg.runner';
import { DEVNET_SOL, DEVNET_USDC } from './devnet-pick';

const owner = Keypair.generate().publicKey;
const vendor = Keypair.generate().publicKey;
const sponsor: Sponsor = {
    relayer: Keypair.generate().publicKey,
    solPriceUsdScaled: 1n,
};
const pair = [
    { mint: DEVNET_USDC, outUsdcMinor: 1_000_000n },
    { mint: DEVNET_SOL, outUsdcMinor: 2_000_000n },
];

const setup = (
    fail: Record<string, PayErrorCode> = {},
    joint?: PayErrorCode,
) => {
    const prepare = jest.fn(
        (
            _d: string,
            _o: PublicKey,
            mint: PublicKey,
            out: bigint,
            s?: Sponsor,
        ) =>
            fail[mint.toBase58()]
                ? Promise.reject(new PayError(fail[mint.toBase58()]))
                : Promise.resolve({
                      mint,
                      needs: {
                          inBaseUnits: out * 10n,
                          reimbursementUsdcMinor: s ? 5n : null,
                      },
                      book: jest.fn(),
                  }),
    );
    const assertDevnetBatchFundable = jest.fn(() =>
        joint ? Promise.reject(new PayError(joint)) : Promise.resolve(),
    );
    const runner = new DevnetLegRunner(
        { prepare } as unknown as DevnetQuotesService,
        { assertDevnetBatchFundable } as unknown as BatchFundingService,
    );
    return { runner, prepare, assertDevnetBatchFundable };
};

describe('DevnetLegRunner', () => {
    it('prepares each leg as the devnet batch does and checks the pair together', async () => {
        const { runner, prepare, assertDevnetBatchFundable } = setup();

        const results = await runner.run(owner, vendor, pair, undefined);

        expect(prepare).toHaveBeenCalledTimes(2);
        expect(prepare.mock.calls[1][0]).toBe(vendor.toBase58());
        expect(assertDevnetBatchFundable).toHaveBeenCalledWith(owner, vendor, [
            expect.objectContaining({ amount: 10_000_000n }),
            expect.objectContaining({ amount: 20_000_000n }),
        ]);
        expect(results).toEqual([
            {
                ...pair[0],
                inBaseUnits: 10_000_000n,
                reimbursementUsdcMinor: null,
                failure: null,
            },
            {
                ...pair[1],
                inBaseUnits: 20_000_000n,
                reimbursementUsdcMinor: null,
                failure: null,
            },
        ]);
    });

    it("reports a leg's own funding refusal as its failure", async () => {
        const { runner, assertDevnetBatchFundable } = setup({
            [DEVNET_SOL]: PayErrorCode.AMOUNT_TOO_SMALL,
        });

        const [usdc, sol] = await runner.run(owner, vendor, pair, undefined);

        expect(usdc.failure).toBeNull();
        expect(sol).toMatchObject({
            failure: PayErrorCode.AMOUNT_TOO_SMALL,
            inBaseUnits: null,
        });
        expect(assertDevnetBatchFundable).not.toHaveBeenCalled();
    });

    it('fails every leg when the pair overspends the wallet together', async () => {
        const { runner } = setup({}, PayErrorCode.INSUFFICIENT_BALANCE);

        const results = await runner.run(owner, vendor, pair, undefined);

        expect(results.map((r) => r.failure)).toEqual([
            PayErrorCode.INSUFFICIENT_BALANCE,
            PayErrorCode.INSUFFICIENT_BALANCE,
        ]);
    });

    it('sponsored: passes the sponsor through and skips the joint SOL check', async () => {
        const { runner, prepare, assertDevnetBatchFundable } = setup();

        const [leg] = await runner.run(owner, vendor, [pair[0]], sponsor);

        expect(prepare.mock.calls[0][4]).toBe(sponsor);
        expect(leg.reimbursementUsdcMinor).toBe(5n);
        expect(assertDevnetBatchFundable).not.toHaveBeenCalled();
    });

    it('rethrows anything that is not a PayError', async () => {
        const { runner, prepare } = setup();
        prepare.mockRejectedValueOnce(new Error('boom'));

        await expect(
            runner.run(owner, vendor, [pair[0]], undefined),
        ).rejects.toThrow('boom');
    });
});
