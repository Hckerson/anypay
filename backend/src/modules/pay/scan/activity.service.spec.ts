import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair, type ParsedTransactionWithMeta } from '@solana/web3.js';
import type { CacheService } from '../../../common/cache/cache.service';
import { ActivityKind, ACTIVITY_SOURCE } from '../../../common/enums/market';
import type { MarketDataService } from '../market/market.port';
import type { MainnetConnection } from '../settlement/mainnet-connection';
import { changesOf, kindOf } from './activity.mappers';
import { WalletActivityService } from './activity.service';

const owner = Keypair.generate().publicKey;
const other = Keypair.generate().publicKey;
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const SOL = NATIVE_MINT.toBase58();

const tokenRow = (amount: string, who = owner) => ({
    accountIndex: 1,
    mint: USDC,
    owner: who.toBase58(),
    uiTokenAmount: { amount, decimals: 6, uiAmount: null, uiAmountString: '' },
});

const tx = (opts: {
    pre: number;
    post: number;
    fee?: number;
    preTokens?: ReturnType<typeof tokenRow>[];
    postTokens?: ReturnType<typeof tokenRow>[];
    payer?: typeof owner;
}): ParsedTransactionWithMeta =>
    ({
        transaction: {
            message: {
                accountKeys: [
                    { pubkey: opts.payer ?? owner },
                    { pubkey: opts.payer ? owner : other },
                ],
            },
        },
        meta: {
            fee: opts.fee ?? 5000,
            preBalances: opts.payer ? [0, opts.pre] : [opts.pre, 0],
            postBalances: opts.payer ? [0, opts.post] : [opts.post, 0],
            preTokenBalances: opts.preTokens ?? [],
            postTokenBalances: opts.postTokens ?? [],
        },
    }) as unknown as ParsedTransactionWithMeta;

const memoryCache = () =>
    ({
        getJson: jest.fn().mockResolvedValue(null),
        setJson: jest.fn().mockResolvedValue(undefined),
    }) as unknown as CacheService;

describe('activity mappers', () => {
    it('adds back the fee the owner paid, so a token swap is not a SOL send', () => {
        const swap = tx({
            pre: 1_000_000,
            post: 995_000,
            preTokens: [tokenRow('0')],
            postTokens: [tokenRow('2500000')],
        });
        const changes = changesOf(swap, owner.toBase58());
        expect(changes).toEqual([
            { mint: USDC, delta: 2_500_000n, decimals: 6 },
        ]);
        expect(kindOf(changes)).toBe(ActivityKind.RECEIVED);
    });

    it('reads a send, a swap and a transaction with no change for the owner', () => {
        const sent = changesOf(
            tx({ pre: 2e9, post: 1e9, fee: 0 }),
            owner.toBase58(),
        );
        expect(sent).toEqual([
            { mint: SOL, delta: -1_000_000_000n, decimals: 9 },
        ]);
        expect(kindOf(sent)).toBe(ActivityKind.SENT);
        const swap = changesOf(
            tx({
                pre: 2e9,
                post: 1e9,
                fee: 0,
                preTokens: [tokenRow('0')],
                postTokens: [tokenRow('9')],
            }),
            owner.toBase58(),
        );
        expect(kindOf(swap)).toBe(ActivityKind.SWAP);
        expect(swap[0].mint).toBe(SOL);
        expect(kindOf([])).toBe(ActivityKind.OTHER);
    });

    it('ignores token balances that belong to someone else and the fee a third party paid', () => {
        const changes = changesOf(
            tx({
                pre: 10,
                post: 10,
                payer: other,
                preTokens: [tokenRow('0', other)],
                postTokens: [tokenRow('5', other)],
            }),
            owner.toBase58(),
        );
        expect(changes).toEqual([]);
    });
});

describe('WalletActivityService', () => {
    const setup = (tokenMarkets: jest.Mock) => {
        const getSignaturesForAddress = jest.fn().mockResolvedValue([
            { signature: 'sig-1', blockTime: 1_700_000_000, err: null },
            {
                signature: 'sig-2',
                blockTime: null,
                err: { InstructionError: [0, 'Custom'] },
            },
        ]);
        const getParsedTransactions = jest.fn().mockResolvedValue([
            tx({
                pre: 5000,
                post: 0,
                preTokens: [tokenRow('0')],
                postTokens: [tokenRow('2000000')],
            }),
            null,
        ]);
        const connection = { getSignaturesForAddress, getParsedTransactions };
        const mainnet = {
            run: jest.fn((op: (c: unknown) => Promise<unknown>) =>
                op(connection),
            ),
        } as unknown as MainnetConnection;
        const service = new WalletActivityService(
            mainnet,
            { tokenMarkets } as unknown as MarketDataService,
            memoryCache(),
        );
        return { service, getSignaturesForAddress };
    };

    it('lists recent transactions newest first, valued at the live price', async () => {
        const { service, getSignaturesForAddress } = setup(
            jest.fn().mockResolvedValue({
                [USDC]: {
                    priceUsdScaled: 10n ** 12n,
                    change24hBps: 0,
                    reserveUsdMicro: null,
                },
            }),
        );
        const result = await service.recent({ address: owner.toBase58() });
        expect(getSignaturesForAddress).toHaveBeenCalledWith(owner, {
            limit: 5,
        });
        expect(result.source).toBe(ACTIVITY_SOURCE);
        expect(result.items[0]).toMatchObject({
            signature: 'sig-1',
            failed: false,
            kind: ActivityKind.RECEIVED,
            changes: [{ mint: USDC, deltaBaseUnits: '2000000', decimals: 6 }],
            valueUsdMicro: '2000000',
            blockTime: new Date(1_700_000_000_000),
        });
        expect(result.items[1]).toMatchObject({
            signature: 'sig-2',
            failed: true,
            kind: ActivityKind.OTHER,
            changes: [],
            valueUsdMicro: null,
            blockTime: null,
        });
    });

    it('keeps the activity when prices are unavailable, with no value', async () => {
        const { service } = setup(
            jest.fn().mockRejectedValue(new Error('down')),
        );
        const result = await service.recent({ address: owner.toBase58() });
        expect(result.items[0].valueUsdMicro).toBeNull();
    });
});
