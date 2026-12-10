import {
    ACCOUNT_SIZE,
    TOKEN_2022_PROGRAM_ID,
    getAssociatedTokenAddressSync,
} from '@solana/spl-token';
import { Keypair, type PublicKey } from '@solana/web3.js';
import { Network } from '../../../../generated/prisma/enums';
import { AccountRent, classicAta } from './account-rent';
import type { ChainReader } from './chain-reader.service';

// A TransferFee Token-2022 mint: its accounts carry a TransferFeeAmount, 182 bytes in all.
jest.mock('@solana/spl-token', () => ({
    ...jest.requireActual<object>('@solana/spl-token'),
    getMint: jest.fn().mockResolvedValue({
        tlvData: Buffer.from([1, 0, 108, 0, ...new Array<number>(108).fill(0)]),
    }),
}));

const TOKEN_2022_ACCOUNT_LEN = 182;
const rentFor = (space: number) => BigInt(128 + space) * 6_960n;
const wallet = Keypair.generate().publicKey;
const usdc = Keypair.generate().publicKey;

const setup = (existing: PublicKey[] = []) => {
    const getMultipleAccountsInfo = jest.fn((atas: PublicKey[]) =>
        Promise.resolve(
            atas.map((ata) =>
                existing.some((e) => e.equals(ata)) ? {} : null,
            ),
        ),
    );
    const chain = {
        on: () => ({
            run: (op: (c: unknown) => unknown) =>
                op({ getMultipleAccountsInfo }),
        }),
        rentExemptMinimum: jest.fn((space: number) =>
            Promise.resolve(rentFor(space)),
        ),
    };
    return {
        rent: new AccountRent(chain as unknown as ChainReader),
        chain,
        getMultipleAccountsInfo,
    };
};

describe('AccountRent.missing', () => {
    it('prices a missing classic account at the classic size and an existing one at nothing', async () => {
        const vendor = Keypair.generate().publicKey;
        const present = classicAta(usdc, vendor);
        const { rent } = setup([present.ata]);

        await expect(
            rent.missing(Network.MAINNET, [classicAta(usdc, wallet), present]),
        ).resolves.toBe(rentFor(ACCOUNT_SIZE));
    });

    it("sizes a missing Token-2022 account by its mint's extensions (B)", async () => {
        const mint = Keypair.generate().publicKey;
        const { rent, chain } = setup();

        const lamports = await rent.missing(Network.MAINNET, [
            {
                ata: getAssociatedTokenAddressSync(
                    mint,
                    wallet,
                    false,
                    TOKEN_2022_PROGRAM_ID,
                ),
                mint,
                tokenProgram: TOKEN_2022_PROGRAM_ID,
            },
        ]);

        expect(chain.rentExemptMinimum).toHaveBeenCalledWith(
            TOKEN_2022_ACCOUNT_LEN,
            Network.MAINNET,
        );
        expect(lamports).toBe(rentFor(TOKEN_2022_ACCOUNT_LEN));
        expect(lamports).toBeGreaterThan(rentFor(ACCOUNT_SIZE));
    });

    it('asks nothing of the chain for no accounts', async () => {
        const { rent, getMultipleAccountsInfo } = setup();

        await expect(rent.missing(Network.MAINNET, [])).resolves.toBe(0n);
        expect(getMultipleAccountsInfo).not.toHaveBeenCalled();
    });
});
