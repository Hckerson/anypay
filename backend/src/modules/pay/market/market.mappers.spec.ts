import { NATIVE_MINT } from '@solana/spl-token';
import { PayError } from '../../../common/errors/pay.error';
import {
    toFxRates,
    toHolding,
    toHoldings,
    toTokenMarkets,
} from './market.mappers';
import {
    type WalletBalanceRow,
    simplePriceSchema,
    tokenPriceSchema,
    walletBalancesSchema,
} from './coingecko.schema';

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

    it('drops a wrapped-SOL account: one SOL holding, the native balance', () => {
        const holdings = toHoldings([
            row({ token_type: 'native', decimals: 9, balance_raw: '5' }),
            row({
                address: NATIVE_MINT.toBase58(),
                decimals: 9,
                balance_raw: '7',
            }),
            row({}),
        ]);
        const sol = holdings.filter((h) => h.mint === NATIVE_MINT.toBase58());
        expect(holdings).toHaveLength(2);
        expect(sol).toHaveLength(1);
        expect(sol[0].balanceBaseUnits).toBe(5n);
    });

    it('still merges any other duplicate mint', () => {
        const merged = toHoldings([
            row({ balance_raw: '3' }),
            row({ balance_raw: '4' }),
        ]);
        expect(merged).toHaveLength(1);
        expect(merged[0].balanceBaseUnits).toBe(7n);
    });

    it('leaves a mint with a malformed price unpriced, and prices the rest', () => {
        const body = tokenPriceSchema.parse({
            data: {
                attributes: {
                    token_prices: { [BONK]: 'N/A', [JUP]: '0.5' },
                    h24_price_change_percentage: { [BONK]: '', [JUP]: '-1.5' },
                    total_reserve_in_usd: { [JUP]: 'NaN' },
                },
            },
        });
        expect(toTokenMarkets(body, [BONK, JUP])).toEqual({
            [BONK]: null,
            [JUP]: {
                priceUsdScaled: 500_000_000_000n,
                change24hBps: -150,
                reserveUsdMicro: null,
            },
        });
        const holding = walletBalancesSchema.parse({
            data: { attributes: { balances: [row({ price_usd: '-1' })] } },
        });
        const [unpriced] = holding.data.attributes.balances;
        expect(toHolding(unpriced).market).toBeNull();
    });

    it('refuses the whole FX table when one rate is malformed', () => {
        const parsed = simplePriceSchema.safeParse({
            'usd-coin': { ngn: 'N/A', usd: '1', eur: '0.9', gbp: '0.8' },
        });
        expect(parsed.success).toBe(false);
    });
});
