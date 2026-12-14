import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
    ACCOUNT_SIZE,
    NATIVE_MINT,
    TOKEN_2022_PROGRAM_ID,
    TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import {
    Keypair,
    PublicKey,
    SystemProgram,
    type SimulatedTransactionResponse,
    type VersionedTransaction,
} from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { Network } from '../../../../generated/prisma/enums';
import { ChainReader } from '../settlement/chain-reader.service';
import {
    MainnetFundingService,
    simulationFailure,
} from './mainnet-funding.service';

// The Token-2022 mint lookup returns one TransferFeeConfig TLV entry (type 1, 108 bytes),
// so its ATA is sized for real by token2022AtaSpace: 182 bytes.
const TOKEN_2022_ACCOUNT_LEN = 182;
jest.mock('@solana/spl-token', () => ({
    ...jest.requireActual<object>('@solana/spl-token'),
    getMint: jest.fn().mockResolvedValue({
        tlvData: Buffer.from([1, 0, 108, 0, ...new Array<number>(108).fill(0)]),
    }),
}));

const owner = Keypair.generate().publicKey;
// Mainnet rent follows the real formula, so a larger account costs visibly more.
const rentFor = (space: number) => BigInt(128 + space) * 6_960n;
const CLASSIC_ATA_RENT = rentFor(ACCOUNT_SIZE);
const PAYER_RENT = rentFor(0);
const SWAP_ROUTE = {
    router: 'iris',
    swapType: 'aggregator',
    priceImpactPct: '0',
    hops: [],
};
const BONK = Keypair.generate().publicKey;
const FEE = 25_000n;
const TIP = 100_000n;
const IN = 1_000_000_000n;

const fixture = (name: string): SimulatedTransactionResponse =>
    JSON.parse(
        readFileSync(
            join(
                __dirname,
                `../../../../test/fixtures/solana/simulate-${name}.json`,
            ),
            'utf8',
        ),
    ) as SimulatedTransactionResponse;

const ata = (tokenProgram = TOKEN_PROGRAM_ID) => ({
    ata: Keypair.generate().publicKey,
    mint: Keypair.generate().publicKey,
    tokenProgram,
});

interface MainnetCase {
    lamports?: bigint;
    tokens?: bigint;
    exists?: boolean[];
    mintProgram?: PublicKey;
    mintAccount?: { owner: PublicKey } | null;
    simulated?: Partial<SimulatedTransactionResponse>;
}

const mainnet = ({
    lamports = 10n ** 15n,
    tokens = 10n ** 15n,
    exists = [],
    mintProgram = TOKEN_PROGRAM_ID,
    mintAccount = { owner: mintProgram },
    simulated = { err: null, logs: [] },
}: MainnetCase = {}) => {
    const rpc = {
        getAccountInfo: jest.fn().mockResolvedValue(mintAccount),
        getMultipleAccountsInfo: jest.fn((keys: PublicKey[]) =>
            Promise.resolve(keys.map((_, i) => (exists[i] ? {} : null))),
        ),
        simulateTransaction: jest.fn().mockResolvedValue({ value: simulated }),
    };
    const settlement = {
        balanceOf: jest.fn((_: PublicKey, mint: PublicKey) =>
            Promise.resolve(mint.equals(NATIVE_MINT) ? lamports : tokens),
        ),
        rentExemptMinimum: jest.fn((space: number) =>
            Promise.resolve(rentFor(space)),
        ),
        on: () => ({
            run: (op: (c: typeof rpc) => Promise<unknown>) => op(rpc),
        }),
    };
    const funding = new MainnetFundingService(
        settlement as unknown as ChainReader,
    );
    return { funding, rpc, settlement };
};

const payment = (
    createdAtas: ReturnType<typeof ata>[] = [],
    tipLamports = 0n,
    route: typeof SWAP_ROUTE | null = SWAP_ROUTE,
) => ({
    inBaseUnits: IN,
    feeLamports: FEE,
    tipLamports,
    createdAtas,
    route,
    transaction: {} as VersionedTransaction,
});

describe('MainnetFundingService.assertMainnetFundable, native SOL input', () => {
    it.each([0, 1, 3])(
        'needs input + fee + rent for %i missing ATA(s), staying rent-exempt, to the lamport; resolves to that rent',
        async (missing) => {
            const atas = Array.from({ length: missing }, () => ata());
            const needed =
                IN + FEE + BigInt(missing) * CLASSIC_ATA_RENT + PAYER_RENT;
            await expect(
                mainnet({ lamports: needed }).funding.assertMainnetFundable(
                    owner,
                    NATIVE_MINT,
                    payment(atas),
                ),
            ).resolves.toBe(BigInt(missing) * CLASSIC_ATA_RENT);
            await expect(
                mainnet({
                    lamports: needed - 1n,
                }).funding.assertMainnetFundable(
                    owner,
                    NATIVE_MINT,
                    payment(atas),
                ),
            ).rejects.toMatchObject({
                code: PayErrorCode.INSUFFICIENT_BALANCE,
            });
        },
    );

    it('charges, and resolves to, no rent for listed ATAs that already exist', async () => {
        const { funding } = mainnet({
            lamports: IN + FEE + PAYER_RENT,
            exists: [true, true],
        });
        await expect(
            funding.assertMainnetFundable(
                owner,
                NATIVE_MINT,
                payment([ata(), ata()]),
            ),
        ).resolves.toBe(0n);
    });

    it('prices a Token-2022 ATA by its mint extensions, above the classic size', async () => {
        const needed = IN + FEE + rentFor(TOKEN_2022_ACCOUNT_LEN) + PAYER_RENT;
        expect(rentFor(TOKEN_2022_ACCOUNT_LEN)).toBeGreaterThan(
            CLASSIC_ATA_RENT,
        );
        const atas = [ata(TOKEN_2022_PROGRAM_ID)];
        await expect(
            mainnet({ lamports: needed - 1n }).funding.assertMainnetFundable(
                owner,
                NATIVE_MINT,
                payment(atas),
            ),
        ).rejects.toMatchObject({ code: PayErrorCode.INSUFFICIENT_BALANCE });
        await expect(
            mainnet({ lamports: needed }).funding.assertMainnetFundable(
                owner,
                NATIVE_MINT,
                payment(atas),
            ),
        ).resolves.toBe(rentFor(TOKEN_2022_ACCOUNT_LEN));
    });

    it('counts the tip, and refuses before simulating', async () => {
        const { funding, rpc } = mainnet({
            lamports: IN + FEE + TIP + PAYER_RENT - 1n,
        });
        await expect(
            funding.assertMainnetFundable(owner, NATIVE_MINT, payment([], TIP)),
        ).rejects.toMatchObject({ code: PayErrorCode.INSUFFICIENT_BALANCE });
        expect(rpc.simulateTransaction).not.toHaveBeenCalled();
    });

    it('refuses a 0.0100 SOL buyer paying 0.0095 SOL: it would end below rent exemption', async () => {
        const { funding } = mainnet({ lamports: 10_000_000n });
        await expect(
            funding.assertMainnetFundable(owner, NATIVE_MINT, {
                ...payment(),
                inBaseUnits: 9_500_000n,
            }),
        ).rejects.toMatchObject({ code: PayErrorCode.INSUFFICIENT_BALANCE });
    });

    it('never applies the devnet AMOUNT_TOO_SMALL rule (the vendor receives USDC)', async () => {
        const { funding, settlement } = mainnet();
        await expect(
            funding.assertMainnetFundable(owner, NATIVE_MINT, {
                ...payment(),
                inBaseUnits: 1n,
            }),
        ).resolves.toBe(0n);
        expect(settlement.balanceOf).toHaveBeenCalledTimes(1);
    });
});

describe('MainnetFundingService.assertMainnetFundable, SPL input', () => {
    it('needs the input in tokens and only fee + rent in lamports', async () => {
        const { funding } = mainnet({ tokens: IN, lamports: FEE + PAYER_RENT });
        await expect(
            funding.assertMainnetFundable(owner, BONK, payment()),
        ).resolves.toBe(0n);
    });

    it.each<[string, MainnetCase]>([
        ['short tokens', { tokens: IN - 1n }],
        ['short lamports', { lamports: FEE + PAYER_RENT - 1n }],
    ])('refuses %s with INSUFFICIENT_BALANCE', async (_, balances) => {
        await expect(
            mainnet(balances).funding.assertMainnetFundable(
                owner,
                BONK,
                payment(),
            ),
        ).rejects.toMatchObject({ code: PayErrorCode.INSUFFICIENT_BALANCE });
    });

    it.each<[string, MainnetCase['mintAccount']]>([
        ['a missing account', null],
        ['a wallet', { owner: SystemProgram.programId }],
        [
            'an account owned by another program',
            { owner: Keypair.generate().publicKey },
        ],
    ])(
        'refuses %s passed as the mint with VALIDATION',
        async (_, mintAccount) => {
            await expect(
                mainnet({ mintAccount }).funding.assertMainnetFundable(
                    owner,
                    BONK,
                    payment(),
                ),
            ).rejects.toMatchObject({ code: PayErrorCode.VALIDATION });
        },
    );

    it("reads the input balance under the mint's own token program", async () => {
        const { funding, settlement } = mainnet({
            mintProgram: TOKEN_2022_PROGRAM_ID,
        });
        await funding.assertMainnetFundable(owner, BONK, payment());
        expect(settlement.balanceOf).toHaveBeenCalledWith(
            owner,
            BONK,
            Network.MAINNET,
            TOKEN_2022_PROGRAM_ID,
        );
    });
});

describe('MainnetFundingService.assertMainnetFundable, simulation guard', () => {
    it('simulates without signatures against a fresh blockhash', async () => {
        const { funding, rpc } = mainnet();
        await funding.assertMainnetFundable(owner, NATIVE_MINT, payment());
        expect(rpc.simulateTransaction).toHaveBeenCalledWith(
            expect.anything(),
            {
                sigVerify: false,
                replaceRecentBlockhash: true,
            },
        );
    });

    it.each([
        ['unfunded-payer', PayErrorCode.INSUFFICIENT_BALANCE],
        ['sol-insufficient', PayErrorCode.INSUFFICIENT_BALANCE],
        ['usdc-insufficient', PayErrorCode.INSUFFICIENT_BALANCE],
        ['other-error', PayErrorCode.ROUTE_UNAVAILABLE],
    ])(
        'maps the recorded %s simulation on a swap to %s',
        async (name, code) => {
            const { funding } = mainnet({ simulated: fixture(name) });
            await expect(
                funding.assertMainnetFundable(owner, NATIVE_MINT, payment()),
            ).rejects.toMatchObject({ code });
        },
    );

    it.each([
        ['usdc-insufficient', PayErrorCode.INSUFFICIENT_BALANCE],
        ['other-error', PayErrorCode.SIMULATION_FAILED],
    ])(
        'maps the recorded %s simulation on a direct USDC transfer to %s',
        async (name, code) => {
            const { funding } = mainnet({ simulated: fixture(name) });
            await expect(
                funding.assertMainnetFundable(
                    owner,
                    BONK,
                    payment([], 0n, null),
                ),
            ).rejects.toMatchObject({ code });
        },
    );
});

describe('simulationFailure', () => {
    it.each<[string, Parameters<typeof simulationFailure>, PayErrorCode]>([
        [
            'InsufficientFundsForFee',
            ['InsufficientFundsForFee', [], true],
            PayErrorCode.INSUFFICIENT_BALANCE,
        ],
        [
            'InsufficientFundsForRent (object form)',
            [{ InsufficientFundsForRent: { account_index: 2 } }, null, false],
            PayErrorCode.INSUFFICIENT_BALANCE,
        ],
        [
            'Custom 1 without an insufficient-funds log',
            [
                { InstructionError: [3, { Custom: 1 }] },
                ['Program log: slippage'],
                true,
            ],
            PayErrorCode.ROUTE_UNAVAILABLE,
        ],
        [
            'an unknown top-level error with no logs',
            ['BlockhashNotFound', null, true],
            PayErrorCode.ROUTE_UNAVAILABLE,
        ],
        [
            'Custom 1 without an insufficient-funds log, and no route',
            [{ InstructionError: [1, { Custom: 1 }] }, [], false],
            PayErrorCode.SIMULATION_FAILED,
        ],
    ])('%s', (_, args, code) => {
        expect(simulationFailure(...args)).toBe(code);
    });
});
