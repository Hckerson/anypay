import { Logger } from '@nestjs/common';
import { Keypair, PublicKey, VersionedTransaction } from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import type { ChainReader } from './chain-reader.service';
import type { DevnetConnection } from './devnet-connection';
import type { MainnetCompiler } from './mainnet-compiler';
import { AccountRent } from './account-rent';
import { SponsoredBuilder } from './sponsored.builder';

const RENT = 2_039_280n;
const SOL_AT_200 = 200n * 10n ** 12n;
const BLOCKHASH = Keypair.generate().publicKey.toBase58();
const relayer = Keypair.generate().publicKey;
const owner = Keypair.generate().publicKey;

const input = (network: Network, data: Record<string, unknown> = {}) => ({
    owner: owner.toBase58(),
    destinationWallet: Keypair.generate().publicKey.toBase58(),
    inputMint: USDC_MINT[network],
    outUsdcMinor: 5_000_000n,
    reference: Keypair.generate().publicKey.toBase58(),
    slippageBps: 0,
    relayer,
    solPriceUsdScaled: SOL_AT_200,
    ...data,
});

const setup = ({ relayerHasUsdc = true, vendorAtaExists = false } = {}) => {
    const getMultipleAccountsInfo = jest.fn((keys: PublicKey[]) =>
        Promise.resolve(keys.map(() => (vendorAtaExists ? {} : null))),
    );
    const chain = {
        hasTokenAccount: jest.fn().mockResolvedValue(relayerHasUsdc),
        rentExemptMinimum: jest.fn().mockResolvedValue(RENT),
        on: () => ({
            run: (op: (c: unknown) => unknown) =>
                op({ getMultipleAccountsInfo }),
        }),
    };
    const devnet = {
        run: (op: (c: unknown) => unknown) =>
            op({
                getLatestBlockhash: () =>
                    Promise.resolve({
                        blockhash: BLOCKHASH,
                        lastValidBlockHeight: 99,
                    }),
            }),
    };
    const compileDirect = jest.fn((payer: PublicKey) =>
        Promise.resolve({
            transaction: {
                message: { header: { numRequiredSignatures: 2 } },
                payer,
            } as unknown as VersionedTransaction,
            resolved: {
                tables: [],
                blockhash: BLOCKHASH,
                lastValidBlockHeight: 99,
            },
        }),
    );
    const builder = new SponsoredBuilder(
        chain as unknown as ChainReader,
        devnet as unknown as DevnetConnection,
        { compileDirect } as unknown as MainnetCompiler,
        new AccountRent(chain as unknown as ChainReader),
    );
    return { builder, chain, compileDirect };
};

describe('SponsoredBuilder', () => {
    beforeEach(() => jest.spyOn(Logger.prototype, 'warn').mockImplementation());
    afterEach(() => jest.restoreAllMocks());

    it('devnet: the relayer is fee payer; the buyer sends bill + reimbursement (2 signatures + the vendor rent)', async () => {
        const { builder } = setup();

        const built = await builder.buildDevnet(input(Network.DEVNET));

        expect(built.transaction.feePayer?.equals(relayer)).toBe(true);
        expect(built.transaction.instructions).toHaveLength(3);
        // (10,000 + 2,039,280) lamports at $200 = $0.409856, +10% → 450,842.
        expect(built.reimbursementUsdcMinor).toBe(450_842n);
        expect(built.inBaseUnits).toBe(5_000_000n + 450_842n);
        expect(built.blockhash).toBe(BLOCKHASH);
        // The buyer is a signer only as token owner, never as fee payer.
        const signers = built.transaction
            .compileMessage()
            .accountKeys.slice(0, 2);
        expect(signers.map((k) => k.toBase58())).toEqual([
            relayer.toBase58(),
            owner.toBase58(),
        ]);
    });

    it('charges no rent when the vendor already has a USDC account', async () => {
        const { builder } = setup({ vendorAtaExists: true });

        const built = await builder.buildDevnet(input(Network.DEVNET));

        expect(built.reimbursementUsdcMinor).toBe(2_200n); // 10,000 lamports, +10%
        expect(built).toMatchObject({
            relayerAllowanceLamports: 10_000n,
            createsAccounts: false,
        });
    });

    it('F1: the relayer may spend exactly what it is repaid for: 2 signatures + the rent it priced', async () => {
        const { builder } = setup();

        const built = await builder.buildDevnet(input(Network.DEVNET));

        expect(built).toMatchObject({
            relayerAllowanceLamports: 10_000n + RENT,
            createsAccounts: true,
        });
    });

    it('F3: a later batch leg prices no vendor-account rent and is allowed none', async () => {
        const { builder, chain } = setup();
        const getMultiple = jest.spyOn(chain, 'on');

        const built = await builder.buildDevnet(
            input(Network.DEVNET, { sharedRentCovered: true }),
        );

        expect(getMultiple).not.toHaveBeenCalled();
        expect(built).toMatchObject({
            reimbursementUsdcMinor: 2_200n,
            relayerAllowanceLamports: 10_000n,
            createsAccounts: false,
        });
    });

    it('refuses to sponsor when the relayer has no USDC account to be repaid into', async () => {
        const { builder } = setup({ relayerHasUsdc: false });

        await expect(
            builder.buildDevnet(input(Network.DEVNET)),
        ).rejects.toMatchObject({
            code: PayErrorCode.SPONSOR_UNAVAILABLE,
        });
    });

    it('sponsors USDC only on devnet: native SOL is VALIDATION', async () => {
        const { builder } = setup();

        await expect(
            builder.buildDevnet(
                input(Network.DEVNET, {
                    inputMint: 'So11111111111111111111111111111111111111112',
                }),
            ),
        ).rejects.toMatchObject({ code: PayErrorCode.VALIDATION });
    });

    it('mainnet USDC: compiles the same legs as v0 with the relayer as payer; the buyer owes no SOL', async () => {
        const { builder, compileDirect } = setup();

        const payment = await builder.buildMainnetUsdc(input(Network.MAINNET));

        expect(compileDirect).toHaveBeenCalledWith(relayer, expect.any(Array));
        expect(payment).toMatchObject({
            inBaseUnits: 5_000_000n + 450_842n,
            minOutUsdcMinor: 5_000_000n,
            reimbursementUsdcMinor: 450_842n,
            route: null,
            feeLamports: 0n,
            tipLamports: 0n,
            createdAtas: [],
        });
    });
});
