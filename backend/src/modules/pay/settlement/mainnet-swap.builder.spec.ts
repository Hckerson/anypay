import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    ASSOCIATED_TOKEN_PROGRAM_ID,
    TOKEN_PROGRAM_ID,
    createRecoverNestedInstruction,
    getAssociatedTokenAddressSync,
} from '@solana/spl-token';
import {
    AddressLookupTableAccount,
    ComputeBudgetProgram,
    PACKET_DATA_SIZE,
    PublicKey,
    SystemProgram,
    type TransactionInstruction,
} from '@solana/web3.js';
import { CacheService } from '../../../common/cache/cache.service';
import type { ReadinessService } from '../../../common/observability/readiness.service';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    SWAP_MAX_ACCOUNTS_LADDER,
    USDC_MINT,
} from '../../../common/enums/solana';
import { JupiterClient } from '../routing/jupiter.client';
import type { JupiterBuild } from '../routing/jupiter.schema';
import { RoutingService } from '../routing/routing.service';
import type { MainnetConnection } from './mainnet-connection';
import { MainnetCompiler } from './mainnet-compiler';
import { MainnetSwapBuilder } from './mainnet-swap.builder';
import { SwapLadder } from './swap-ladder';

/** Bodies recorded from one live read-only call each (see test/fixtures/jupiter). */
const fixture = <T>(name: string): T =>
    JSON.parse(
        readFileSync(
            join(__dirname, '../../../../test/fixtures/jupiter', name),
            'utf8',
        ),
    ) as T;
const ORDER = fixture<object>('order-exact-out.json');
const BUILD = fixture<JupiterBuild>('build-exact-in.json');

const SOL = 'So11111111111111111111111111111111111111112';
const MEMO_PROGRAM = 'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr';
/** The taker and vendor the /build fixture was recorded for. */
const OWNER = '2CUGpcFsdZh6tkRYWzHfaUCC2SWXwsykaHwg5kTpqznq';
const VENDOR = 'Grr9WnZdcetQywtFXog81UhqmnJyvFhb4AT3ipw44mZP';
const VENDOR_USDC_ATA = '8Ti6AMEkfZnFjKTa3kJw9mNsyjgKC5vwCxViqgViMj9S';
const TAKER_USDC_ATA = '3TyyNLKLxjJBGS7AQq8e4rinYt1LHS3Bvf5tKqv3gqSU';
const REFERENCE = 'GHtXQBsoZHVnNFa9YevAzFr17DJjgHXk3ycTKD5xD3Zi';
const BLOCKHASH = 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG';
const LAST_VALID = 455_782_045;
const ACTIVE = BigInt('18446744073709551615'); // u64::MAX = never deactivated
const TARGET = 1_000_000n;
// The recorded order quotes inAmount 17_871_330 for the 1 USDC target.
const PAD_1 = 18_050_044n; // ceil(17_871_330 × 10100 / 10000)
const PAD_2 = 18_228_757n; // ceil(17_871_330 × 10200 / 10000)

const INPUT = {
    owner: OWNER,
    destinationWallet: VENDOR,
    inputMint: SOL,
    outUsdcMinor: TARGET,
    reference: REFERENCE,
    slippageBps: 100,
};

/** Every account Jupiter's instructions touch, as a real lookup table would hold. */
const jupiterAccounts = [
    ...BUILD.computeBudgetInstructions,
    ...BUILD.setupInstructions,
    BUILD.swapInstruction,
    ...(BUILD.cleanupInstruction ? [BUILD.cleanupInstruction] : []),
].flatMap((ix) => ix.accounts.map((a) => new PublicKey(a.pubkey)));

const lookupTable = (
    key: PublicKey,
    addresses: PublicKey[],
    deactivationSlot = ACTIVE,
) =>
    new AddressLookupTableAccount({
        key,
        state: {
            deactivationSlot,
            lastExtendedSlot: 0,
            lastExtendedSlotStartIndex: 0,
            addresses,
        },
    });

const json = (body: unknown) => new Response(JSON.stringify(body));

const setup = ({ fillTables = true, deactivated = false } = {}) => {
    const config = new ConfigService({
        JUPITER_API_BASE_URL: 'https://jupiter.test',
        JUPITER_API_KEY: 'test-key',
    });
    const readiness = { register: jest.fn() } as unknown as ReadinessService;
    const routing = new RoutingService(
        new JupiterClient(config),
        new CacheService(new ConfigService({}), readiness),
    );
    const firstTable = Object.keys(BUILD.addressesByLookupTableAddress)[0];
    const connection = {
        getLatestBlockhash: jest.fn().mockResolvedValue({
            blockhash: BLOCKHASH,
            lastValidBlockHeight: LAST_VALID,
        }),
        getAddressLookupTable: jest.fn((key: PublicKey) =>
            Promise.resolve({
                value: lookupTable(
                    key,
                    fillTables && key.toBase58() === firstTable
                        ? jupiterAccounts
                        : [],
                    deactivated ? 0n : ACTIVE,
                ),
            }),
        ),
    };
    const mainnet = {
        run: <T>(op: (c: typeof connection) => Promise<T>) => op(connection),
    } as unknown as MainnetConnection;
    return new MainnetSwapBuilder(
        new SwapLadder(routing),
        new MainnetCompiler(mainnet),
    );
};

/** Queue the /order reply, then one /build reply per override given. */
const jupiterReplies = (
    fetchMock: jest.SpyInstance,
    ...builds: {
        minOut: bigint;
        swap?: JupiterBuild['swapInstruction'];
        inAmount?: string;
        patch?: Partial<JupiterBuild>;
    }[]
) => {
    fetchMock.mockResolvedValueOnce(json(ORDER));
    for (const { minOut, swap, inAmount, patch } of builds) {
        fetchMock.mockImplementationOnce((url: string) =>
            Promise.resolve(
                json({
                    ...BUILD,
                    inAmount:
                        inAmount ?? new URL(url).searchParams.get('amount'),
                    otherAmountThreshold: minOut.toString(),
                    swapInstruction: swap ?? BUILD.swapInstruction,
                    ...patch,
                }),
            ),
        );
    }
};

/** A web3.js instruction in Jupiter's JSON shape, to splice into a recorded /build. */
const asJupiter = (ix: TransactionInstruction) => ({
    programId: ix.programId.toBase58(),
    accounts: ix.keys.map(({ pubkey, isSigner, isWritable }) => ({
        pubkey: pubkey.toBase58(),
        isSigner,
        isWritable,
    })),
    data: ix.data.toString('base64'),
});

const buildParams = (fetchMock: jest.SpyInstance, call: number) =>
    Object.fromEntries(
        new URL((fetchMock.mock.calls as [string][])[call][0]).searchParams,
    );

const rejection = async (promise: Promise<unknown>): Promise<PayError> => {
    const error: unknown = await promise.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(PayError);
    return error as PayError;
};

describe('MainnetSwapBuilder', () => {
    let fetchMock: jest.SpyInstance;

    beforeEach(() => {
        fetchMock = jest.spyOn(global, 'fetch');
        jest.spyOn(Logger.prototype, 'log').mockImplementation();
        jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    });

    afterEach(() => jest.restoreAllMocks());

    it('pads the quoted input by slippage and builds into the vendor USDC ATA', async () => {
        jupiterReplies(fetchMock, { minOut: TARGET + 500n });

        const swap = await setup().buildMainnetPayment(INPUT);

        expect(buildParams(fetchMock, 1)).toMatchObject({
            amount: PAD_1.toString(),
            taker: OWNER,
            destinationTokenAccount: VENDOR_USDC_ATA,
            slippageBps: '100',
        });
        expect(swap.inBaseUnits).toBe(PAD_1);
        expect(swap.minOutUsdcMinor).toBe(TARGET + 500n);
        expect(swap.route?.router).toBe('jupiterz');
        expect(swap.blockhash).toBe(BLOCKHASH);
        expect(swap.lastValidBlockHeight).toBe(LAST_VALID);
        expect(swap.transaction.message.recentBlockhash).toBe(BLOCKHASH);
        expect(swap.transaction.message.staticAccountKeys[0].toBase58()).toBe(
            OWNER,
        );
        expect(swap.transaction.serialize().length).toBeLessThanOrEqual(
            PACKET_DATA_SIZE,
        );
    });

    it('creates the vendor USDC ATA (buyer pays) right after the compute budget', async () => {
        jupiterReplies(fetchMock, { minOut: TARGET });

        const { message } = (await setup().buildMainnetPayment(INPUT))
            .transaction;

        const keys = message.getAccountKeys({
            addressLookupTableAccounts: [
                lookupTable(
                    new PublicKey(
                        Object.keys(BUILD.addressesByLookupTableAddress)[0],
                    ),
                    jupiterAccounts,
                ),
            ],
        });
        const at = (i: number) => keys.get(i)!.toBase58();
        const createAta =
            message.compiledInstructions[
                BUILD.computeBudgetInstructions.length
            ];
        expect(at(createAta.programIdIndex)).toBe(
            ASSOCIATED_TOKEN_PROGRAM_ID.toBase58(),
        );
        expect(createAta.accountKeyIndexes.slice(0, 4).map(at)).toEqual([
            OWNER,
            VENDOR_USDC_ATA,
            VENDOR,
            USDC_MINT.MAINNET,
        ]);
        expect(Array.from(createAta.data)).toEqual([1]); // CreateIdempotent
    });

    it('carries the reference on a 0-lamport self transfer, never on Memo or the swap', async () => {
        jupiterReplies(fetchMock, { minOut: TARGET });

        const { message } = (await setup().buildMainnetPayment(INPUT))
            .transaction;

        const keys = message.staticAccountKeys.map((k) => k.toBase58());
        const programOf = (ix: { programIdIndex: number }) =>
            keys[ix.programIdIndex];
        const referenceIndex = keys.indexOf(REFERENCE);
        expect(referenceIndex).toBeGreaterThan(-1);
        expect(message.isAccountSigner(referenceIndex)).toBe(false);
        expect(message.isAccountWritable(referenceIndex)).toBe(false);

        const carriers = message.compiledInstructions.filter((ix) =>
            ix.accountKeyIndexes.includes(referenceIndex),
        );
        expect(carriers).toHaveLength(1);
        expect(programOf(carriers[0])).toBe(SystemProgram.programId.toBase58());
        expect(message.compiledInstructions.map(programOf)).not.toContain(
            MEMO_PROGRAM,
        );

        const swapIx = message.compiledInstructions.find(
            (ix) => programOf(ix) === BUILD.swapInstruction.programId,
        );
        expect(Buffer.from(swapIx!.data)).toEqual(
            Buffer.from(BUILD.swapInstruction.data, 'base64'),
        );
        expect(swapIx!.accountKeyIndexes).toHaveLength(
            BUILD.swapInstruction.accounts.length,
        );
    });

    it('retries with a second pad when the guaranteed output is short', async () => {
        jupiterReplies(fetchMock, { minOut: TARGET - 1n }, { minOut: TARGET });

        const swap = await setup().buildMainnetPayment(INPUT);

        expect(buildParams(fetchMock, 1).amount).toBe(PAD_1.toString());
        expect(buildParams(fetchMock, 2).amount).toBe(PAD_2.toString());
        expect(swap.inBaseUnits).toBe(PAD_2);
        expect(swap.minOutUsdcMinor).toBe(TARGET);
    });

    it('still widens the pad when SLIPPAGE_BPS is 0', async () => {
        jupiterReplies(fetchMock, { minOut: TARGET - 1n }, { minOut: TARGET });

        await setup().buildMainnetPayment({ ...INPUT, slippageBps: 0 });

        // MIN_SWAP_PAD_BPS = 50 per attempt: ceil(17_871_330 × 1.005), then × 1.010.
        expect(buildParams(fetchMock, 1).amount).toBe('17960687');
        expect(buildParams(fetchMock, 2).amount).toBe(PAD_1.toString());
        expect(buildParams(fetchMock, 1).slippageBps).toBe('0');
    });

    it('refuses a swap whose guaranteed output stays below the invoice', async () => {
        jupiterReplies(
            fetchMock,
            { minOut: TARGET - 1n },
            { minOut: TARGET - 1n },
        );

        const error = await rejection(setup().buildMainnetPayment(INPUT));

        expect(error.code).toBe(PayErrorCode.ROUTE_UNAVAILABLE);
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it('refuses a build whose swap pays the taker instead of the vendor', async () => {
        const toTaker = {
            ...BUILD.swapInstruction,
            accounts: BUILD.swapInstruction.accounts.filter(
                (a) => a.pubkey !== VENDOR_USDC_ATA,
            ),
        };
        expect(toTaker.accounts.map((a) => a.pubkey)).toContain(TAKER_USDC_ATA);
        jupiterReplies(fetchMock, { minOut: TARGET, swap: toTaker });

        const error = await rejection(setup().buildMainnetPayment(INPUT));

        expect(error.code).toBe(PayErrorCode.ROUTE_UNAVAILABLE);
    });

    it('refuses a build that spends a different input amount', async () => {
        jupiterReplies(fetchMock, {
            minOut: TARGET,
            inAmount: (PAD_1 + 1n).toString(),
        });

        const error = await rejection(setup().buildMainnetPayment(INPUT));

        expect(error.code).toBe(PayErrorCode.ROUTE_UNAVAILABLE);
    });

    it('refuses a deactivated lookup table', async () => {
        jupiterReplies(fetchMock, { minOut: TARGET });

        const error = await rejection(
            setup({ deactivated: true }).buildMainnetPayment(INPUT),
        );

        expect(error.code).toBe(PayErrorCode.ROUTE_UNAVAILABLE);
    });

    it('rebuilds down the maxAccounts ladder while the transaction is over the packet size, then refuses', async () => {
        const rungs = SWAP_MAX_ACCOUNTS_LADDER.map(() => ({ minOut: TARGET }));
        jupiterReplies(fetchMock, ...rungs);

        const error = await rejection(
            setup({ fillTables: false }).buildMainnetPayment(INPUT),
        );

        expect(error.code).toBe(PayErrorCode.ROUTE_UNAVAILABLE);
        // Call 0 is /order; each rung is one /build with a smaller account cap.
        const caps = rungs.map(
            (_, i) => buildParams(fetchMock, i + 1).maxAccounts,
        );
        expect(caps).toEqual(
            SWAP_MAX_ACCOUNTS_LADDER.map((n) =>
                n === undefined ? undefined : String(n),
            ),
        );
    });

    it('lists every ATA it may create and bounds the fee for the funding check', async () => {
        jupiterReplies(fetchMock, { minOut: TARGET });

        const swap = await setup().buildMainnetPayment(INPUT);

        // Ours first, then Jupiter's setup ATAs for the taker (wSOL, USDC).
        const jupiterAtas = BUILD.setupInstructions
            .filter(
                (ix) => ix.programId === ASSOCIATED_TOKEN_PROGRAM_ID.toBase58(),
            )
            .map((ix) => ix.accounts[1].pubkey);
        expect(swap.createdAtas.map(({ ata }) => ata.toBase58())).toEqual([
            VENDOR_USDC_ATA,
            ...new Set(jupiterAtas),
        ]);
        expect(jupiterAtas).toContain(TAKER_USDC_ATA);
        // 1 signature × 5000 + ceil(5566 µlamports × min(8 ix × 200k, 1.4M) / 1e6).
        expect(swap.feeLamports).toBe(5_000n + 7_793n);
        expect(swap.tipLamports).toBe(0n);
        expect(swap.createdAtas[0]).toEqual({
            ata: new PublicKey(VENDOR_USDC_ATA),
            mint: new PublicKey(USDC_MINT.MAINNET),
            tokenProgram: TOKEN_PROGRAM_ID,
            payer: new PublicKey(OWNER),
        });
    });

    it('pays a USDC input straight to the vendor, without Jupiter', async () => {
        const payment = await setup().buildMainnetPayment({
            ...INPUT,
            inputMint: USDC_MINT.MAINNET,
        });

        expect(fetchMock).not.toHaveBeenCalled();
        expect(payment.inBaseUnits).toBe(TARGET);
        expect(payment.minOutUsdcMinor).toBe(TARGET);
        expect(payment.route).toBeNull();
        expect(payment.createdAtas.map(({ ata }) => ata.toBase58())).toEqual([
            VENDOR_USDC_ATA,
        ]);
        expect(payment.feeLamports).toBe(5_000n);
        expect(payment.tipLamports).toBe(0n);

        const { message } = payment.transaction;
        const keys = message.staticAccountKeys.map((k) => k.toBase58());
        const [createAta, transfer, ...rest] = message.compiledInstructions;
        expect(rest).toHaveLength(0);
        expect(keys[createAta.programIdIndex]).toBe(
            ASSOCIATED_TOKEN_PROGRAM_ID.toBase58(),
        );
        expect(keys[transfer.programIdIndex]).toBe(TOKEN_PROGRAM_ID.toBase58());
        // transferChecked: source, mint, destination, owner, then the reference.
        expect(transfer.accountKeyIndexes.map((i) => keys[i])).toEqual([
            getAssociatedTokenAddressSync(
                new PublicKey(USDC_MINT.MAINNET),
                new PublicKey(OWNER),
            ).toBase58(),
            USDC_MINT.MAINNET,
            VENDOR_USDC_ATA,
            OWNER,
            REFERENCE,
        ]);
        const referenceIndex = keys.indexOf(REFERENCE);
        expect(message.isAccountSigner(referenceIndex)).toBe(false);
        expect(message.isAccountWritable(referenceIndex)).toBe(false);
        expect(message.addressTableLookups).toHaveLength(0);
    });

    it('refuses an invalid vendor wallet as VALIDATION', async () => {
        const error = await rejection(
            setup().buildMainnetPayment({
                ...INPUT,
                destinationWallet: 'not-a-wallet',
            }),
        );

        expect(error.code).toBe(PayErrorCode.VALIDATION);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("counts lamports the payer sends in Jupiter's tip and other instructions", async () => {
        const owner = new PublicKey(OWNER);
        const send = (lamports: number) =>
            asJupiter(
                SystemProgram.transfer({
                    fromPubkey: owner,
                    toPubkey: new PublicKey(VENDOR),
                    lamports,
                }),
            );
        jupiterReplies(fetchMock, {
            minOut: TARGET,
            patch: {
                tipInstruction: send(10_000),
                otherInstructions: [send(2_000)],
            },
        });

        const swap = await setup().buildMainnetPayment(INPUT);

        // The 0-lamport reference transfer adds nothing.
        expect(swap.tipLamports).toBe(12_000n);
    });

    it('ignores a RecoverNested instruction when listing ATAs to create', async () => {
        const recover = createRecoverNestedInstruction(
            new PublicKey(TAKER_USDC_ATA),
            new PublicKey(USDC_MINT.MAINNET),
            new PublicKey(VENDOR_USDC_ATA),
            new PublicKey(TAKER_USDC_ATA),
            new PublicKey(USDC_MINT.MAINNET),
            new PublicKey(OWNER),
        );
        jupiterReplies(fetchMock, { minOut: TARGET });
        const plain = await setup().buildMainnetPayment(INPUT);
        jupiterReplies(fetchMock, {
            minOut: TARGET,
            patch: { otherInstructions: [asJupiter(recover)] },
        });

        const withRecover = await setup().buildMainnetPayment(INPUT);

        expect(Array.from(recover.data)).toEqual([2]);
        expect(withRecover.createdAtas).toEqual(plain.createdAtas);
    });

    it.each([
        [
            'clamps a compute unit limit above the cap',
            2_000_000,
            5_000n + 7_793n,
        ],
        [
            'honours a compute unit limit below the cap',
            300_000,
            5_000n + 1_670n,
        ],
    ])('%s', async (_label, units, fee) => {
        jupiterReplies(fetchMock, {
            minOut: TARGET,
            patch: {
                computeBudgetInstructions: [
                    ...BUILD.computeBudgetInstructions,
                    asJupiter(
                        ComputeBudgetProgram.setComputeUnitLimit({ units }),
                    ),
                ],
            },
        });

        const swap = await setup().buildMainnetPayment(INPUT);

        // 5566 µlamports × min(units, 1.4M) / 1e6, rounded up.
        expect(swap.feeLamports).toBe(fee);
    });
});
