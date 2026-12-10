import { SafetyLevel } from '../../../common/enums/market';
import { PayErrorCode } from '../../../common/enums/pay';
import type { MixInput } from '../../../lib/mix';
import { valueUsdMicro } from '../../../lib/valuation';
import type { LegResult } from './plan-leg.runner';
import { settle } from './plan-settle';

const TOKEN = 'Token1111111111111111111111111111111111111';
const BALANCE = 100_000_000n; // 100 whole tokens at $1
const PRICE = 10n ** 12n;

const base: MixInput = {
    holdings: [
        {
            mint: TOKEN,
            decimals: 6,
            balanceBaseUnits: BALANCE,
            priceUsdScaled: PRICE,
            valueUsdMicro: valueUsdMicro(BALANCE, PRICE, 6),
            safety: SafetyLevel.SAFE,
        },
    ],
    targetUsdcMinor: 100_000_000n,
    maxLegs: 1,
    legOverheadUsdcMinor: 0n,
    padBps: 200,
};

const result = (
    mint: string,
    out: bigint,
    failure: PayErrorCode | null,
    inBaseUnits: bigint | null,
): LegResult => ({
    mint,
    outUsdcMinor: out,
    inBaseUnits,
    reimbursementUsdcMinor: null,
    failure,
});

describe('settle', () => {
    it('re-prices a whole-balance leg that ran out on its real quote, and re-picks it smaller', async () => {
        const outs: bigint[] = [];
        const runLeg = jest.fn((mint: string, out: bigint) => {
            outs.push(out);
            // The real quote needs 1% more input than the picker priced: over the balance.
            return Promise.resolve(
                outs.length === 1
                    ? result(
                          mint,
                          out,
                          PayErrorCode.INSUFFICIENT_BALANCE,
                          BALANCE + 1_000_000n,
                      )
                    : result(mint, out, null, BALANCE - 1n),
            );
        });

        const { results, dropped } = await settle(base, runLeg, 2);

        expect(runLeg).toHaveBeenCalledTimes(2);
        expect(outs[1]).toBeLessThan(outs[0]);
        expect(results[0].failure).toBeNull();
        expect(dropped).toEqual([]);
    });

    it('drops it, with the reason, when it still runs out after re-pricing', async () => {
        const runLeg = jest.fn((mint: string, out: bigint) =>
            Promise.resolve(
                result(
                    mint,
                    out,
                    PayErrorCode.INSUFFICIENT_BALANCE,
                    BALANCE + 1_000_000n,
                ),
            ),
        );

        const { dropped } = await settle(base, runLeg, 2);

        expect(dropped).toEqual([
            { mint: TOKEN, failure: PayErrorCode.INSUFFICIENT_BALANCE },
        ]);
    });

    it('drops a leg with no route at once, with its reason (no re-pricing)', async () => {
        const runLeg = jest.fn((mint: string, out: bigint) =>
            Promise.resolve(
                result(mint, out, PayErrorCode.ROUTE_UNAVAILABLE, null),
            ),
        );

        const { dropped } = await settle(base, runLeg, 2);

        expect(runLeg).toHaveBeenCalledTimes(1);
        expect(dropped).toEqual([
            { mint: TOKEN, failure: PayErrorCode.ROUTE_UNAVAILABLE },
        ]);
    });

    it("GoGo (Worker three's numbers): re-sized so Jupiter's quote × (1 + top pad) fits, not dropped", async () => {
        const spendable = 8_072_300_000n; // SOL lamports after the plan reserve
        const price = 62_430_000_000_000n; // ~$62.43 per whole SOL here, so ~$504 held
        const gogo: MixInput = {
            ...base,
            holdings: [
                {
                    mint: TOKEN,
                    decimals: 9,
                    balanceBaseUnits: spendable,
                    priceUsdScaled: price,
                    valueUsdMicro: valueUsdMicro(spendable, price, 9),
                    safety: SafetyLevel.SAFE,
                },
            ],
            targetUsdcMinor: 4_492_186_133n,
        };
        // Pad 1 short of the min out, pad 2 spends 8.0855 SOL: Jupiter's quote ≈ 8.0855 / 1.02.
        const quote = (8_085_500_000n * 100n) / 102n;
        const outs: bigint[] = [];
        const runLeg = jest.fn((mint: string, out: bigint) => {
            outs.push(out);
            return Promise.resolve(
                outs.length === 1
                    ? result(
                          mint,
                          out,
                          PayErrorCode.INSUFFICIENT_BALANCE,
                          8_085_500_000n,
                      )
                    : result(mint, out, null, spendable - 1n),
            );
        });

        const { dropped } = await settle(gogo, runLeg, 2);

        expect(dropped).toEqual([]);
        const resizedQuote = (quote * outs[1]) / outs[0];
        expect((resizedQuote * 102n) / 100n).toBeLessThanOrEqual(spendable);
    });
});
