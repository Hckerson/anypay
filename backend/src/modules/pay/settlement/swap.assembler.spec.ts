import { Logger } from '@nestjs/common';
import {
    ComputeBudgetInstruction,
    ComputeBudgetProgram,
    Keypair,
    type PublicKey,
    type TransactionInstruction,
} from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { MAX_COMPUTE_UNIT_LIMIT } from '../../../common/enums/solana';
import type { ExactInBuild } from '../routing/routing.types';
import type { MainnetCompiler } from './mainnet-compiler';
import type { AccountRent } from './account-rent';
import { reimbursementFor } from './sponsorship';
import { type Assembly, SwapAssembler } from './swap.assembler';

const SOL_AT_200 = 200n * 10n ** 12n;
const relayer = Keypair.generate().publicKey;
const owner = Keypair.generate().publicKey;
const BILL = 5_000_000n;
const CEILING = 600_000n;
const KNOWN_RENT = 2_039_280n;

const asJupiter = (ix: TransactionInstruction) => ({
    programId: ix.programId.toBase58(),
    accounts: ix.keys.map(({ pubkey, isSigner, isWritable }) => ({
        pubkey: pubkey.toBase58(),
        isSigner,
        isWritable,
    })),
    data: ix.data.toString('base64'),
});

const build = (
    minOut: bigint,
    { price = 1_003, heap = 1024, table = 'Table1' } = {},
): ExactInBuild => ({
    inAmount: 27_000_000n,
    outAmount: minOut,
    minOutAmount: minOut,
    instructions: {
        computeBudget: [
            asJupiter(
                ComputeBudgetProgram.setComputeUnitPrice({
                    microLamports: price,
                }),
            ),
        ],
        setup: [],
        // A stand-in swap instruction, told apart by its heap size.
        swap: asJupiter(ComputeBudgetProgram.requestHeapFrame({ bytes: heap })),
        cleanup: null,
        other: [],
        tip: null,
    },
    addressLookupTableAddresses: [table],
});

const base: Assembly = {
    owner: owner.toBase58(),
    destinationWallet: Keypair.generate().publicKey.toBase58(),
    outUsdcMinor: BILL,
    reference: Keypair.generate().publicKey.toBase58(),
};
const sponsored: Assembly = {
    ...base,
    sponsor: {
        relayer,
        solPriceUsdScaled: SOL_AT_200,
        ceiling: CEILING,
        knownRent: KNOWN_RENT,
    },
};

const setup = ({ fits = true, used = 150_777 } = {}) => {
    const compileRoute = jest.fn(
        (_payer: PublicKey, instructions: TransactionInstruction[]) =>
            Promise.resolve(
                fits
                    ? {
                          transaction: { instructions },
                          resolved: { blockhash: 'b' },
                      }
                    : null,
            ),
    );
    const unitsUsed = jest.fn().mockResolvedValue(used);
    const assembler = new SwapAssembler(
        { compileRoute, unitsUsed } as unknown as MainnetCompiler,
        {
            missing: jest.fn().mockResolvedValue(0n),
        } as unknown as AccountRent,
    );
    return { assembler, compileRoute, unitsUsed };
};

const ceilDivMicro = (n: bigint) => (n + 999_999n) / 1_000_000n;
const isBudget = (ix: TransactionInstruction, type: string) =>
    ix.programId.equals(ComputeBudgetProgram.programId) &&
    ComputeBudgetInstruction.decodeInstructionType(ix) === type;
const limitOf = (instructions: TransactionInstruction[]) =>
    ComputeBudgetInstruction.decodeSetComputeUnitLimit(instructions[0]).units;
const pricesOf = (instructions: TransactionInstruction[]) =>
    instructions
        .filter((ix) => isBudget(ix, 'SetComputeUnitPrice'))
        .map((ix) =>
            Number(
                ComputeBudgetInstruction.decodeSetComputeUnitPrice(ix)
                    .microLamports,
            ),
        );
const swapsOf = (instructions: TransactionInstruction[]) =>
    instructions.filter((ix) => isBudget(ix, 'RequestHeapFrame'));
/** SPL Token transferChecked: [12, u64 LE amount, decimals]. */
const transfersOf = (instructions: TransactionInstruction[]) =>
    instructions
        .filter((ix) => ix.data[0] === 12 && ix.data.length === 10)
        .map((ix) => ix.data.readBigUInt64LE(1));

describe('SwapAssembler.assemble', () => {
    beforeEach(() => jest.spyOn(Logger.prototype, 'warn').mockImplementation());
    afterEach(() => jest.restoreAllMocks());

    it('sponsored: probes at the max limit and price 0, then sets used × 1.2 and the reimbursement that limit implies', async () => {
        const { assembler, compileRoute, unitsUsed } = setup();

        const result = await assembler.assemble(sponsored, [build(6_000_000n)]);

        const [probe, final] = compileRoute.mock.calls.map(([, ixs]) => ixs);
        expect(compileRoute.mock.calls[0][0]).toBe(relayer);
        expect(limitOf(probe)).toBe(Number(MAX_COMPUTE_UNIT_LIMIT));
        expect(pricesOf(probe)).toEqual([]);
        expect(unitsUsed).toHaveBeenCalledTimes(1);
        expect(limitOf(final)).toBe(180_933);
        expect(pricesOf(final)).toEqual([1_003]);
        const expected = reimbursementFor(
            {
                unitLimit: 180_933n,
                unitPrice: 1_003n,
                rentLamports: KNOWN_RENT,
                sentLamports: 0n,
            },
            SOL_AT_200,
        );
        expect(result).toMatchObject({
            reimbursement: expected,
            minOutUsdcMinor: 6_000_000n,
            tipLamports: 0n,
            // F1: what that reimbursement repays, in lamports: the relayer may spend no more.
            relayerAllowanceLamports:
                10_000n + ceilDivMicro(180_933n * 1_003n) + KNOWN_RENT,
            createsAccounts: true,
        });
        // The bill to the vendor, then that exact amount back to the relayer.
        expect(transfersOf(final)).toEqual([BILL, expected]);
    });

    it('never closes the buyer USDC account: surplus stays as their change', async () => {
        const { assembler } = setup();

        const result = await assembler.assemble(sponsored, [build(6_000_000n)]);

        // CloseAccount is SPL Token instruction 9.
        expect(
            result?.instructions.some(
                (ix) => ix.data[0] === 9 && ix.keys.length === 3,
            ),
        ).toBe(false);
    });

    it('unsponsored: the buyer is fee payer and the vendor gets the bill, with no reimbursement leg', async () => {
        const { assembler, compileRoute } = setup();

        const result = await assembler.assemble(base, [build(6_000_000n)]);

        expect(compileRoute.mock.calls[0][0].equals(owner)).toBe(true);
        expect(result).toMatchObject({
            reimbursement: 0n,
            relayerAllowanceLamports: null,
            createsAccounts: false,
        });
        expect(transfersOf(result!.instructions)).toEqual([BILL]);
    });

    it('merges legs: both swaps, one price (the highest), every table once, and their guarantees summed', async () => {
        const { assembler, compileRoute } = setup();

        const result = await assembler.assemble(
            { ...base, heldUsdcMinor: 1_000_000n },
            [
                build(2_100_000n, { price: 900, heap: 1024, table: 'T1' }),
                build(2_100_000n, { price: 1_500, heap: 2048, table: 'T1' }),
            ],
        );

        const final = result!.instructions;
        expect(swapsOf(final)).toHaveLength(2);
        expect(pricesOf(final)).toEqual([1_500]);
        expect((compileRoute.mock.calls[1] as unknown[])[2]).toEqual(['T1']);
        expect(result).toMatchObject({ minOutUsdcMinor: 5_200_000n });
    });

    it('returns null when the probe is too large, so the ladder tries a smaller route', async () => {
        const { assembler, unitsUsed } = setup({ fits: false });

        await expect(
            assembler.assemble(sponsored, [build(6_000_000n)]),
        ).resolves.toBeNull();
        expect(unitsUsed).not.toHaveBeenCalled();
    });

    it('refuses swaps whose guaranteed output cannot cover the bill and the relayer', async () => {
        const { assembler } = setup();

        await expect(
            assembler.assemble(sponsored, [build(BILL)]),
        ).rejects.toMatchObject({ code: PayErrorCode.ROUTE_UNAVAILABLE });
        await expect(
            assembler.assemble({ ...base, heldUsdcMinor: 0n }, [
                build(BILL - 1n),
            ]),
        ).rejects.toMatchObject({ code: PayErrorCode.ROUTE_UNAVAILABLE });
    });
});
