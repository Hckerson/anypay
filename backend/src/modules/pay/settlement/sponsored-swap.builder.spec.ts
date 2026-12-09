import { NATIVE_MINT, getAssociatedTokenAddressSync } from '@solana/spl-token';
import { Keypair, type VersionedTransaction } from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    MAX_COMPUTE_UNIT_LIMIT,
    SPONSORED_MAX_UNIT_PRICE,
} from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import { MAINNET_USDC } from './mainnet-payment';
import type { SwapAssembler } from './swap.assembler';
import { SponsoredSwapBuilder } from './sponsored-swap.builder';
import { classicAta, type AccountRent } from './account-rent';
import type { SponsoredBuilder } from './sponsored.builder';
import { reimbursementFor } from './sponsorship';
import type { SwapLadder } from './swap-ladder';

const SOL_AT_200 = 200n * 10n ** 12n;
const RENT = 2_039_280n;
const relayer = Keypair.generate().publicKey;
const owner = Keypair.generate().publicKey;
const ROUTE = {
    router: 'iris',
    swapType: 'aggregator',
    priceImpactPct: '0',
    hops: [],
};

const input = (inputMint = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN') => ({
    owner: owner.toBase58(),
    destinationWallet: Keypair.generate().publicKey.toBase58(),
    inputMint,
    outUsdcMinor: 5_000_000n,
    reference: Keypair.generate().publicKey.toBase58(),
    slippageBps: 100,
    relayer,
    solPriceUsdScaled: SOL_AT_200,
});

const setup = () => {
    const transaction = {
        message: { header: { numRequiredSignatures: 2 } },
    } as unknown as VersionedTransaction;
    const ladder = {
        fit: jest.fn().mockResolvedValue({
            route: ROUTE,
            result: {
                transaction,
                instructions: [],
                resolved: {
                    tables: [],
                    blockhash: 'b',
                    lastValidBlockHeight: 9,
                },
                builds: [{ inAmount: 27_000_000n, minOutAmount: 5_900_000n }],
                minOutUsdcMinor: 5_900_000n,
                reimbursement: 410_000n,
                relayerAllowanceLamports: 2_200_000n,
                createsAccounts: true,
            },
        }),
    };
    const sponsored = {
        assertRelayerAccount: jest.fn().mockResolvedValue(undefined),
        buildMainnetUsdc: jest.fn().mockResolvedValue('usdc-payment'),
    };
    const rent = { missing: jest.fn().mockResolvedValue(RENT * 2n) };
    const builder = new SponsoredSwapBuilder(
        ladder as unknown as SwapLadder,
        {} as SwapAssembler,
        sponsored as unknown as SponsoredBuilder,
        rent as unknown as AccountRent,
    );
    return { builder, ladder, sponsored, rent };
};

describe('SponsoredSwapBuilder.buildMainnetSwap', () => {
    it("swaps into the buyer's USDC account with the relayer as Jupiter's payer, covering bill + the most it can owe", async () => {
        const { builder, ladder, sponsored } = setup();

        const payment = await builder.buildMainnetSwap(input());

        expect(sponsored.assertRelayerAccount).toHaveBeenCalledWith(
            Network.MAINNET,
            relayer,
        );
        const ceiling = reimbursementFor(
            {
                unitLimit: MAX_COMPUTE_UNIT_LIMIT,
                unitPrice: SPONSORED_MAX_UNIT_PRICE,
                rentLamports: RENT * 2n,
            },
            SOL_AT_200,
        );
        expect(ladder.fit).toHaveBeenCalledWith(
            expect.objectContaining({
                outUsdcMinor: 5_000_000n + ceiling,
                destinationTokenAccount: getAssociatedTokenAddressSync(
                    MAINNET_USDC,
                    owner,
                ).toBase58(),
                payer: relayer.toBase58(),
                taker: owner.toBase58(),
            }),
            expect.any(Function),
        );
        expect(payment).toMatchObject({
            inBaseUnits: 27_000_000n,
            minOutUsdcMinor: 5_900_000n,
            route: ROUTE,
            reimbursementUsdcMinor: 410_000n,
            feeLamports: 0n,
            tipLamports: 0n,
            createdAtas: [],
        });
    });

    it('passes the relayer allowance and whether it creates accounts onto the payment', async () => {
        const { builder } = setup();

        await expect(builder.buildMainnetSwap(input())).resolves.toMatchObject({
            relayerAllowanceLamports: 2_200_000n,
            createsAccounts: true,
        });
    });

    it('F3 terms: a later batch leg prices none of the shared USDC account rent', async () => {
        const { builder, rent } = setup();

        const terms = await builder.terms(
            { relayer, solPriceUsdScaled: SOL_AT_200, sharedRentCovered: true },
            owner,
            Keypair.generate().publicKey,
        );

        expect(rent.missing).not.toHaveBeenCalled();
        expect(terms.knownRent).toBe(0n);
    });

    it('terms: refuses an unrepayable relayer, then sizes the most it can be owed', async () => {
        const { builder, sponsored, rent } = setup();
        const vendor = Keypair.generate().publicKey;

        const terms = await builder.terms(
            { relayer, solPriceUsdScaled: SOL_AT_200 },
            owner,
            vendor,
        );

        expect(sponsored.assertRelayerAccount).toHaveBeenCalledWith(
            Network.MAINNET,
            relayer,
        );
        expect(rent.missing).toHaveBeenCalledWith(Network.MAINNET, [
            classicAta(MAINNET_USDC, owner),
            classicAta(MAINNET_USDC, vendor),
        ]);
        expect(terms).toEqual({
            relayer,
            solPriceUsdScaled: SOL_AT_200,
            knownRent: RENT * 2n,
            ceiling: reimbursementFor(
                {
                    unitLimit: MAX_COMPUTE_UNIT_LIMIT,
                    unitPrice: SPONSORED_MAX_UNIT_PRICE,
                    rentLamports: RENT * 2n,
                },
                SOL_AT_200,
            ),
        });
    });

    it('pays USDC directly, without Jupiter', async () => {
        const { builder, ladder, sponsored } = setup();

        await expect(
            builder.buildMainnetSwap(input(MAINNET_USDC.toBase58())),
        ).resolves.toBe('usdc-payment');
        expect(sponsored.buildMainnetUsdc).toHaveBeenCalled();
        expect(ladder.fit).not.toHaveBeenCalled();
    });

    it('does not sponsor native SOL: a buyer holding SOL pays its own fee', async () => {
        const { builder } = setup();

        await expect(
            builder.buildMainnetSwap(input(NATIVE_MINT.toBase58())),
        ).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
    });
});
