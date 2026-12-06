import { NATIVE_MINT } from '@solana/spl-token';
import { PayError } from '../../../common/errors/pay.error';
import {
    mergeByMint,
    toFxRates,
    toHolding,
    toTokenInfo,
    toTokenMarkets,
} from './market.mappers';
import type { WalletBalanceRow } from './coingecko.schema';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const JUP = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';

const row = (o: Partial<WalletBalanceRow>): WalletBalanceRow => ({
    address: BONK,
    token_type: 'spl',
    name: 'Bonk',
    symbol: 'BONK',
    decimals: 5,
    balance_raw: '100000000000',
    price_usd: '0.00002345',
    h24_price_change_percentage: '-3.5',
    total_reserve_in_usd: '12000000.5',
    ...o,
});

describe('market mappers', () => {
    it('scales the fiat-per-USDC table and refuses a missing currency', () => {
        const body = {
            'usd-coin': {
                ngn: '1532.12',
                usd: '0.999912',
                eur: '0.86',
                gbp: '0.74',
            },
        };
        expect(toFxRates(body)).toEqual({
            NGN: '1532120000',
            USD: '999912',
            EUR: '860000',
            GBP: '740000',
        });
        expect(() => toFxRates({ 'usd-coin': { usd: '1' } })).toThrow(PayError);
    });

    it('maps token prices, marking unknown or zero-priced mints unpriceable', () => {
        const body = {
            data: {
                attributes: {
                    token_prices: { [BONK]: '0.00002345', [JUP]: '0' },
                    h24_price_change_percentage: { [BONK]: '12.5' },
                    total_reserve_in_usd: { [BONK]: '9000.25' },
                },
            },
        };
        expect(toTokenMarkets(body, [BONK, JUP, 'missing'])).toEqual({
            [BONK]: {
                priceUsdScaled: 23_450_000n,
                change24hBps: 1_250,
                reserveUsdMicro: 9_000_250_000n,
            },
            [JUP]: null,
            missing: null,
        });
    });

    it('keys native SOL by the wrapped-SOL mint and uses raw balances', () => {
        const sol = toHolding(
            row({
                token_type: 'native',
                address: 'native',
                decimals: 9,
                balance_raw: '5',
            }),
        );
        expect(sol.mint).toBe(NATIVE_MINT.toBase58());
        expect(sol.balanceBaseUnits).toBe(5n);
        expect(toHolding(row({ price_usd: null })).market).toBeNull();
    });

    it('merges native SOL with a wrapped-SOL account', () => {
        const a = toHolding(
            row({ token_type: 'native', decimals: 9, balance_raw: '5' }),
        );
        const b = toHolding(
            row({
                address: NATIVE_MINT.toBase58(),
                decimals: 9,
                balance_raw: '7',
            }),
        );
        const merged = mergeByMint([a, b, toHolding(row({}))]);
        expect(merged).toHaveLength(2);
        expect(merged[0].balanceBaseUnits).toBe(12n);
    });

    it('reads safety signals, keeping unknowns as null', () => {
        const info = toTokenInfo({
            data: {
                attributes: {
                    address: BONK,
                    name: 'Bonk',
                    symbol: 'BONK',
                    image_url: 'https://img.test/bonk.png',
                    gt_score: '72.75',
                    mint_authority: 'no',
                    freeze_authority:
                        '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin',
                    is_honeypot: 'unknown',
                    holders: { distribution_percentage: { top_10: '32.9547' } },
                },
            },
        });
        expect(info).toEqual({
            mint: BONK,
            name: 'Bonk',
            symbol: 'BONK',
            imageUrl: 'https://img.test/bonk.png',
            gtScore: 72.75,
            mintAuthority: false,
            freezeAuthority: true,
            honeypot: null,
            top10Bps: 3_295,
        });
    });
});
