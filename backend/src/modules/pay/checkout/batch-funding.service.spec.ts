import { ACCOUNT_SIZE, NATIVE_MINT, TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { Keypair, type PublicKey } from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    SOL_FEE_HEADROOM_LAMPORTS as HEADROOM,
    SYSTEM_ACCOUNT_SPACE,
} from '../../../common/enums/checkout';
import type { ChainReader } from '../settlement/chain-reader.service';
import {
    BatchFundingService,
    type MainnetBatchLeg,
} from './batch-funding.service';
import type { MainnetFundingService } from './mainnet-funding.service';

const RENT = 890_880n;
const ATA_RENT = 2_039_280n;
const FEE = 25_000n;
const owner = Keypair.generate().publicKey;
const vendor = Keypair.generate().publicKey;
const key = () => Keypair.generate().publicKey;
const vendorUsdc = key();

const setup = (lamports: bigint, vendorHasAta = false) => {
    const chain = {
        balanceOf: jest.fn((w: PublicKey, mint: PublicKey) =>
            Promise.resolve(mint.equals(NATIVE_MINT) ? lamports : 10n ** 12n),
        ),
        rentExemptMinimum: jest.fn((space: number) =>
            Promise.resolve(
                space === SYSTEM_ACCOUNT_SPACE
                    ? RENT
                    : space === ACCOUNT_SIZE
                      ? ATA_RENT
                      : 0n,
            ),
        ),
        hasTokenAccount: jest.fn().mockResolvedValue(vendorHasAta),
    };
    const mainnet = {
        tokenBalance: jest.fn().mockResolvedValue(10n ** 12n),
        missingAtaRent: jest.fn().mockResolvedValue(ATA_RENT),
    };
    const service = new BatchFundingService(
        chain as unknown as ChainReader,
        mainnet as unknown as MainnetFundingService,
    );
    return { service, mainnet };
};

/** An SPL swap leg creating the shared vendor USDC account and one of its own. */
const swapLeg = (): MainnetBatchLeg => {
    const mint = key();
    return {
        mint,
        payment: {
            inBaseUnits: 1_000n,
            feeLamports: FEE,
            tipLamports: 0n,
            createdAtas: [vendorUsdc, key()].map((ata) => ({
                ata,
                mint,
                tokenProgram: TOKEN_PROGRAM_ID,
            })),
        },
    };
};

describe('BatchFundingService.assertMainnetBatchFundable', () => {
    const legs = [swapLeg(), swapLeg(), swapLeg()];
    // 3 fees + the vendor account once + 3 own accounts + the payer's rent.
    const exact = 3n * FEE + 4n * ATA_RENT + RENT;

    it('passes 3 legs with exactly enough SOL, pricing the shared account once, on leg 0', async () => {
        const { service, mainnet } = setup(exact);
        await expect(
            service.assertMainnetBatchFundable(owner, legs),
        ).resolves.toEqual([2n * ATA_RENT, ATA_RENT, ATA_RENT]);
        expect(mainnet.missingAtaRent).toHaveBeenCalledTimes(4);
    });

    it('refuses 1 lamport short with INSUFFICIENT_BALANCE', async () => {
        const { service } = setup(exact - 1n);
        await expect(
            service.assertMainnetBatchFundable(owner, legs),
        ).rejects.toMatchObject({
            code: PayErrorCode.INSUFFICIENT_BALANCE,
        });
    });

    it('needs no SOL for sponsored legs', async () => {
        const { service } = setup(0n);
        const sponsored = legs.map((l) => ({
            ...l,
            payment: { ...l.payment, feeLamports: 0n, createdAtas: [] },
        }));
        await expect(
            service.assertMainnetBatchFundable(owner, sponsored),
        ).resolves.toEqual([0n, 0n, 0n]);
    });
});

describe('BatchFundingService.assertDevnetBatchFundable', () => {
    const usdc = key();
    const legs = [
        { mint: usdc, amount: 1_000_000n },
        { mint: NATIVE_MINT, amount: 5_000_000n },
    ];
    // SOL input + 2 × headroom + the vendor's USDC account + the payer's rent.
    const exact = 5_000_000n + 2n * HEADROOM + ATA_RENT + RENT;

    it.each<[string, bigint, boolean, PayErrorCode | bigint[]]>([
        [
            'exactly enough, new vendor account (the USDC leg pays its rent)',
            exact,
            false,
            [ATA_RENT, 0n],
        ],
        [
            '1 lamport short, new vendor account',
            exact - 1n,
            false,
            PayErrorCode.INSUFFICIENT_BALANCE,
        ],
        [
            'vendor account exists: no rent for it',
            exact - ATA_RENT,
            true,
            [0n, 0n],
        ],
    ])('%s', async (_, lamports, vendorHasAta, outcome) => {
        const { service } = setup(lamports, vendorHasAta);
        const run = service.assertDevnetBatchFundable(owner, vendor, legs);
        await (Array.isArray(outcome)
            ? expect(run).resolves.toEqual(outcome)
            : expect(run).rejects.toMatchObject({ code: outcome }));
    });
});
