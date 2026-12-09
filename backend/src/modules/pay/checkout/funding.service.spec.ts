import { ACCOUNT_SIZE, NATIVE_MINT } from '@solana/spl-token';
import { Keypair, PublicKey } from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    SOL_FEE_HEADROOM_LAMPORTS,
    SYSTEM_ACCOUNT_SPACE,
} from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';
import { ChainReader } from '../settlement/chain-reader.service';
import { FundingService } from './funding.service';

const USDC = new PublicKey(USDC_MINT[Network.DEVNET]);
const owner = Keypair.generate().publicKey;
const vendor = Keypair.generate().publicKey;
const WALLET_RENT = 890_880n;
const ATA_RENT = 2_039_280n;
const RENT: Record<number, bigint> = {
    [SYSTEM_ACCOUNT_SPACE]: WALLET_RENT,
    [ACCOUNT_SIZE]: ATA_RENT,
};

interface Balances {
    ownerTokens?: bigint;
    ownerLamports?: bigint;
    vendorLamports?: bigint;
    vendorHasAta?: boolean;
}

const setup = ({
    ownerTokens = 10_000_000n,
    ownerLamports = 10n ** 9n,
    vendorLamports = 10n ** 9n,
    vendorHasAta = true,
}: Balances = {}) => {
    const settlement = {
        balanceOf: jest.fn((wallet: PublicKey, mint: PublicKey) => {
            if (!mint.equals(NATIVE_MINT)) return Promise.resolve(ownerTokens);
            return Promise.resolve(
                wallet.equals(owner) ? ownerLamports : vendorLamports,
            );
        }),
        hasTokenAccount: jest.fn().mockResolvedValue(vendorHasAta),
        rentExemptMinimum: jest.fn((space: number) =>
            Promise.resolve(RENT[space]),
        ),
    };
    const funding = new FundingService(settlement as unknown as ChainReader);
    return { funding, settlement };
};

const check = (
    balances: Balances,
    mint: PublicKey,
    amount: bigint,
    sponsored = false,
) =>
    setup(balances).funding.assertFundable(
        owner,
        vendor,
        mint,
        amount,
        sponsored,
    );

describe('FundingService.assertFundable, USDC', () => {
    it('passes when tokens cover the amount and SOL covers the fee, staying rent-exempt', async () => {
        await expect(
            check(
                { ownerLamports: SOL_FEE_HEADROOM_LAMPORTS + WALLET_RENT },
                USDC,
                10_000_000n,
            ),
        ).resolves.toBeUndefined();
    });

    it.each<[string, Balances]>([
        ['too few tokens', { ownerTokens: 9_999_999n }],
        [
            'SOL for the fee that would leave the payer below rent exemption',
            { ownerLamports: SOL_FEE_HEADROOM_LAMPORTS + WALLET_RENT - 1n },
        ],
        [
            'no SOL for a new vendor account',
            {
                vendorHasAta: false,
                ownerLamports:
                    SOL_FEE_HEADROOM_LAMPORTS + ATA_RENT + WALLET_RENT - 1n,
            },
        ],
    ])('refuses %s with INSUFFICIENT_BALANCE', async (_, balances) => {
        await expect(check(balances, USDC, 10_000_000n)).rejects.toMatchObject({
            code: PayErrorCode.INSUFFICIENT_BALANCE,
        });
    });

    it('passes when SOL covers the fee plus the new vendor account rent', async () => {
        await expect(
            check(
                {
                    vendorHasAta: false,
                    ownerLamports:
                        SOL_FEE_HEADROOM_LAMPORTS + ATA_RENT + WALLET_RENT,
                },
                USDC,
                10_000_000n,
            ),
        ).resolves.toBeUndefined();
    });
});

describe('FundingService.assertFundable, native SOL', () => {
    it.each<[string, bigint, bigint]>([
        [
            'the fee headroom is missing',
            1_000_000n,
            1_000_000n + SOL_FEE_HEADROOM_LAMPORTS - 1n,
        ],
        // 0.0100 SOL paying 0.0095 SOL would leave the payer below rent exemption.
        ['the payer would drop below rent exemption', 9_500_000n, 10_000_000n],
    ])(
        'refuses with INSUFFICIENT_BALANCE when %s',
        async (_, amount, ownerLamports) => {
            await expect(
                check({ ownerLamports }, NATIVE_MINT, amount),
            ).rejects.toMatchObject({
                code: PayErrorCode.INSUFFICIENT_BALANCE,
            });
        },
    );

    it('passes when the payer keeps exactly the rent-exempt minimum', async () => {
        await expect(
            check(
                {
                    ownerLamports:
                        1_000_000n + SOL_FEE_HEADROOM_LAMPORTS + WALLET_RENT,
                },
                NATIVE_MINT,
                1_000_000n,
            ),
        ).resolves.toBeUndefined();
    });

    it('refuses with AMOUNT_TOO_SMALL below rent exemption to an empty vendor wallet', async () => {
        await expect(
            check({ vendorLamports: 0n }, NATIVE_MINT, WALLET_RENT - 1n),
        ).rejects.toMatchObject({ code: PayErrorCode.AMOUNT_TOO_SMALL });
    });

    it.each<[string, Balances, bigint]>([
        [
            'exactly the rent-exempt minimum to an empty wallet',
            { vendorLamports: 0n },
            WALLET_RENT,
        ],
        ['a dust amount to a funded wallet', { vendorLamports: 1n }, 1n],
    ])('allows %s', async (_, balances, amount) => {
        await expect(
            check(balances, NATIVE_MINT, amount),
        ).resolves.toBeUndefined();
    });
});

describe('FundingService.assertFundable, sponsored', () => {
    const ZERO_SOL: Balances = {
        ownerLamports: 0n,
        vendorLamports: 0n,
        vendorHasAta: false,
    };

    it('passes a 0-SOL buyer whose tokens cover bill + reimbursement exactly', async () => {
        await expect(
            check(
                { ...ZERO_SOL, ownerTokens: 10_050_000n },
                USDC,
                10_050_000n,
                true,
            ),
        ).resolves.toBeUndefined();
    });

    it('refuses one unit short with INSUFFICIENT_BALANCE', async () => {
        await expect(
            check(
                { ...ZERO_SOL, ownerTokens: 10_049_999n },
                USDC,
                10_050_000n,
                true,
            ),
        ).rejects.toMatchObject({ code: PayErrorCode.INSUFFICIENT_BALANCE });
    });

    it('refuses native SOL with VALIDATION: a SOL payer pays its own fee', async () => {
        await expect(
            check({}, NATIVE_MINT, 1_000n, true),
        ).rejects.toMatchObject({ code: PayErrorCode.VALIDATION });
    });
});
