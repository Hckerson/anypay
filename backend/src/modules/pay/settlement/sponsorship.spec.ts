import {
    ASSOCIATED_TOKEN_PROGRAM_ID,
    TOKEN_PROGRAM_ID,
    getAssociatedTokenAddressSync,
} from '@solana/spl-token';
import {
    ComputeBudgetInstruction,
    ComputeBudgetProgram,
    Keypair,
    SystemProgram,
} from '@solana/web3.js';
import {
    MAX_COMPUTE_UNIT_LIMIT,
    SPONSORED_MAX_UNIT_PRICE,
} from '../../../common/enums/solana';
import {
    type Settlement,
    headroomLimit,
    reimbursementFor,
    settlementIxs,
    sponsoredPrice,
    sponsoredSwapIxs,
} from './sponsorship';

const key = () => Keypair.generate().publicKey;
const SOL_AT_200 = 200n * 10n ** 12n;

const settlement = (): Settlement => ({
    usdc: key(),
    owner: key(),
    vendor: key(),
    relayer: key(),
    bill: 5_000_000n,
    reimbursement: 300_000n,
    reference: key(),
});

/** transferChecked data: [12, amount u64 LE, decimals]. */
const amountOf = (data: Buffer) => data.readBigUInt64LE(1);

describe('settlementIxs', () => {
    it('creates the vendor account (relayer pays), pays the bill with the reference, then repays the relayer', () => {
        const s = settlement();
        const [create, bill, repay] = settlementIxs(s);
        const ata = (owner: typeof s.owner) =>
            getAssociatedTokenAddressSync(s.usdc, owner);

        expect(create.programId.equals(ASSOCIATED_TOKEN_PROGRAM_ID)).toBe(true);
        expect(create.keys[0].pubkey.equals(s.relayer)).toBe(true);
        expect(create.keys[1].pubkey.equals(ata(s.vendor))).toBe(true);

        expect(bill.programId.equals(TOKEN_PROGRAM_ID)).toBe(true);
        expect(bill.keys[0].pubkey.equals(ata(s.owner))).toBe(true);
        expect(bill.keys[2].pubkey.equals(ata(s.vendor))).toBe(true);
        expect(amountOf(bill.data)).toBe(5_000_000n);
        expect(bill.keys.at(-1)).toMatchObject({
            pubkey: s.reference,
            isSigner: false,
            isWritable: false,
        });

        expect(repay.keys[2].pubkey.equals(ata(s.relayer))).toBe(true);
        expect(amountOf(repay.data)).toBe(300_000n);
        // The buyer signs only as token owner; nothing asks it for SOL.
        expect(
            [create, bill, repay].some((ix) =>
                ix.programId.equals(SystemProgram.programId),
            ),
        ).toBe(false);
    });
});

describe('reimbursementFor', () => {
    it('repays both signatures, priority at the set limit, rents and tips, plus the margin', () => {
        // 10,000 + ceil(200,000 × 1,000 / 1e6) = 200 + 2,039,280 rent + 0 tip = 2,049,480 lamports.
        const usdc = reimbursementFor(
            {
                unitLimit: 200_000n,
                unitPrice: 1_000n,
                rentLamports: 2_039_280n,
            },
            SOL_AT_200,
        );
        // $0.409896 × 1.10 = $0.4508856 → rounded up.
        expect(usdc).toBe(450_886n);
    });

    it('charges only the two signatures when nothing is created and no price is set', () => {
        expect(
            reimbursementFor(
                { unitLimit: 0n, unitPrice: 0n, rentLamports: 0n },
                SOL_AT_200,
            ),
        ).toBe(2_200n); // 10,000 lamports = $0.002, +10%
    });
});

describe('headroomLimit and sponsoredPrice', () => {
    it('sets the limit to the used units plus 20%, never past the max', () => {
        expect(headroomLimit(150_777n)).toBe(180_933n);
        expect(headroomLimit(1_300_000n)).toBe(MAX_COMPUTE_UNIT_LIMIT);
    });

    it("caps Jupiter's suggested price", () => {
        expect(sponsoredPrice(1_003n)).toBe(1_003n);
        expect(sponsoredPrice(10n ** 9n)).toBe(SPONSORED_MAX_UNIT_PRICE);
    });
});

describe('sponsoredSwapIxs', () => {
    it('orders budget, buyer USDC account (relayer pays), route, then the settlement legs', () => {
        const s = settlement();
        const route = [ComputeBudgetProgram.requestHeapFrame({ bytes: 1024 })];
        const ixs = sponsoredSwapIxs(180_933n, 1_003n, route, s);

        expect(
            ComputeBudgetInstruction.decodeSetComputeUnitLimit(ixs[0]).units,
        ).toBe(180_933);
        expect(
            ComputeBudgetInstruction.decodeSetComputeUnitPrice(ixs[1])
                .microLamports,
        ).toBe(1_003n);
        expect(ixs[2].keys[0].pubkey.equals(s.relayer)).toBe(true);
        expect(
            ixs[2].keys[1].pubkey.equals(
                getAssociatedTokenAddressSync(s.usdc, s.owner),
            ),
        ).toBe(true);
        expect(ixs[3]).toBe(route[0]);
        expect(ixs).toHaveLength(7);
    });

    it('sets no price instruction when Jupiter suggests none', () => {
        expect(sponsoredSwapIxs(100n, 0n, [], settlement())).toHaveLength(5);
    });
});
