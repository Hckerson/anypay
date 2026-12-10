import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair } from '@solana/web3.js';
import { SafetyLevel } from '../../../common/enums/market';
import { PayErrorCode } from '../../../common/enums/pay';
import { BPS_DENOMINATOR } from '../../../common/enums/money';
import { pickMix } from '../../../lib/mix';
import { swapPadBps } from '../settlement/swap-ladder';
import type { WalletHolding } from '../market/market.port';
import {
    legOverheadsFor,
    planLegCost,
    solReserve,
    toMixHoldings,
} from './plan-inputs';
import { toLegDto } from './plan-dto';
import { relayerLamportsFor } from '../settlement/sponsorship';
import {
    PLAN_SPONSORED_ATAS,
    PLAN_TOKEN_ACCOUNT_RENT_LAMPORTS,
} from '../../../common/enums/plan';

const SOL = NATIVE_MINT.toBase58();
const market = {
    priceUsdScaled: 10n ** 12n,
    change24hBps: null,
    reserveUsdMicro: null,
};
const held = (mint: string, balance: bigint, priced = true): WalletHolding => ({
    mint,
    symbol: null,
    name: null,
    decimals: mint === SOL ? 9 : 6,
    balanceBaseUnits: balance,
    market: priced ? market : null,
});

describe('plan inputs', () => {
    it('offers native SOL net of the plan reserve, and skips unpriced or empty holdings', () => {
        const mix = toMixHoldings(
            [
                held(SOL, solReserve() + 1_000n),
                held(SOL + 'x', 5n, false),
                held('Dust', 2_000_000n),
            ],
            new Map([['Dust', { level: SafetyLevel.SAFE }]]),
        );
        expect(mix.map((h) => [h.mint, h.balanceBaseUnits, h.safety])).toEqual([
            [SOL, 1_000n, null],
            ['Dust', 2_000_000n, SafetyLevel.SAFE],
        ]);
        expect(mix[1].valueUsdMicro).toBe(2_000_000n);
        expect(toMixHoldings([held(SOL, solReserve())], new Map())).toEqual([]);
    });

    it('caps a leg asked for its whole balance so the top-pad input still fits', () => {
        const balance = 100_000_000n;
        const padBps = swapPadBps(100);
        const { legs, shortUsdcMinor } = pickMix({
            holdings: toMixHoldings(
                [held('Dust', balance)],
                new Map([['Dust', { level: SafetyLevel.SAFE }]]),
            ),
            targetUsdcMinor: balance,
            maxLegs: 1,
            legOverheadUsdcMinor: 0n,
            padBps,
        });
        const topInput =
            (legs[0].outUsdcMinor * BigInt(BPS_DENOMINATOR + padBps)) /
            BigInt(BPS_DENOMINATOR);
        expect(topInput).toBeLessThanOrEqual(balance);
        expect(shortUsdcMinor).toBeGreaterThan(0n);
    });

    it('reserves SOL per leg for fees, plus account rent and the wallet minimum', () => {
        const perLeg = solReserve(2) - solReserve(1);
        expect(perLeg).toBe(5_000n + 140_000n); // signature + 1.4M CU × 100k µlamports
        expect(solReserve(0)).toBe(2n * 2_039_280n + 890_880n);
        expect(solReserve()).toBe(solReserve(3));
    });

    it('charges no overhead unsponsored, and a positive bound sponsored', () => {
        expect(legOverheadsFor(null)).toEqual({ first: 0n, other: 0n });
        const sponsor = {
            relayer: Keypair.generate().publicKey,
            solPriceUsdScaled: 150n * 10n ** 12n,
        };
        const at150 = legOverheadsFor(sponsor);
        expect(at150.other).toBeGreaterThan(0n);
        expect(at150.first).toBeGreaterThan(at150.other);
        expect(
            legOverheadsFor({
                ...sponsor,
                solPriceUsdScaled: 300n * 10n ** 12n,
            }).other,
        ).toBeGreaterThan(at150.other);
    });

    it('a 3-leg sponsored plan reserves fees on every leg and the shared rent once (leg 0)', () => {
        const fees = relayerLamportsFor(planLegCost(false));
        const reserved =
            relayerLamportsFor(planLegCost(true)) +
            2n * relayerLamportsFor(planLegCost(false));
        expect(reserved).toBe(
            3n * fees + PLAN_SPONSORED_ATAS * PLAN_TOKEN_ACCOUNT_RENT_LAMPORTS,
        );
    });

    it('renders a leg with its reason text and string amounts', () => {
        expect(
            toLegDto(
                {
                    mint: 'A',
                    outUsdcMinor: 5n,
                    inBaseUnits: null,
                    reimbursementUsdcMinor: null,
                    failure: PayErrorCode.ROUTE_UNAVAILABLE,
                },
                new Map([['A', { symbol: 'AAA', decimals: 9 }]]),
            ),
        ).toEqual({
            mint: 'A',
            symbol: 'AAA',
            decimals: 9,
            outUsdcMinor: '5',
            inBaseUnits: null,
            reimbursementUsdcMinor: null,
            ok: false,
            failure: PayErrorCode.ROUTE_UNAVAILABLE,
            failureText: expect.any(String) as string,
        });
    });
});
