import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair } from '@solana/web3.js';
import { Network } from '../../../../generated/prisma/enums';
import { ChainReader } from './chain-reader.service';
import { DevnetConnection } from './devnet-connection';
import { MainnetConnection } from './mainnet-connection';

const owner = Keypair.generate().publicKey;

const connectionWith = (rent: jest.Mock) =>
    ({
        run: (op: (c: unknown) => Promise<unknown>) =>
            op({ getMinimumBalanceForRentExemption: rent }),
    }) as unknown as DevnetConnection & MainnetConnection;

describe('ChainReader.rentExemptMinimum', () => {
    it('asks the cluster once per account size and reuses the answer', async () => {
        const rent = jest.fn().mockResolvedValue(890_880);
        const cached = new ChainReader(
            connectionWith(rent),
            {} as MainnetConnection,
        );
        await expect(cached.rentExemptMinimum(0, Network.DEVNET)).resolves.toBe(
            890_880n,
        );
        await cached.rentExemptMinimum(0, Network.DEVNET);
        expect(rent).toHaveBeenCalledTimes(1);
    });

    it('retries after a failed lookup instead of caching the failure', async () => {
        const rent = jest
            .fn()
            .mockRejectedValueOnce(new Error('rpc down'))
            .mockResolvedValue(890_880);
        const cached = new ChainReader(
            connectionWith(rent),
            {} as MainnetConnection,
        );
        await expect(
            cached.rentExemptMinimum(0, Network.DEVNET),
        ).rejects.toThrow();
        await expect(cached.rentExemptMinimum(0, Network.DEVNET)).resolves.toBe(
            890_880n,
        );
    });

    it('asks each network separately and never shares a cached answer', async () => {
        const devnetRent = jest.fn().mockResolvedValue(890_880);
        const mainnetRent = jest.fn().mockResolvedValue(900_000);
        const both = new ChainReader(
            connectionWith(devnetRent),
            connectionWith(mainnetRent),
        );
        await expect(both.rentExemptMinimum(0, Network.DEVNET)).resolves.toBe(
            890_880n,
        );
        await expect(both.rentExemptMinimum(0, Network.MAINNET)).resolves.toBe(
            900_000n,
        );
        expect(
            [devnetRent, mainnetRent].map((m) => m.mock.calls.length),
        ).toEqual([1, 1]);
    });
});

describe('ChainReader.balanceOf', () => {
    it('reads the network it is given', async () => {
        const devnetBalance = jest.fn().mockResolvedValue(1);
        const mainnetBalance = jest.fn().mockResolvedValue(2);
        const networks = new ChainReader(
            {
                run: (op: (c: unknown) => Promise<unknown>) =>
                    op({ getBalance: devnetBalance }),
            } as unknown as DevnetConnection,
            {
                run: (op: (c: unknown) => Promise<unknown>) =>
                    op({ getBalance: mainnetBalance }),
            } as unknown as MainnetConnection,
        );
        await expect(
            networks.balanceOf(owner, NATIVE_MINT, Network.MAINNET),
        ).resolves.toBe(2n);
        await expect(
            networks.balanceOf(owner, NATIVE_MINT, Network.DEVNET),
        ).resolves.toBe(1n);
    });
});
