import {
    MINT_SIZE,
    MintLayout,
    NATIVE_MINT,
    TOKEN_2022_PROGRAM_ID,
    TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import { Keypair, PublicKey, SystemProgram } from '@solana/web3.js';
import { IntentStatus, Network } from '../../../../generated/prisma/enums';
import type { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import { USDC_PRICE_USD_SCALED } from '../../../common/enums/checkout';
import type { MarketDataService } from '../market/market.port';
import type { TokenSafetyService } from '../market/token-safety.service';
import type { MainnetConnection } from '../settlement/mainnet-connection';
import type { TokenCostService } from './token-cost.service';
import { TokensService } from './tokens.service';

const INTENT = '3f2b7c1e-0000-4000-8000-000000000001';
const owner = Keypair.generate().publicKey.toBase58();
const BONK = Keypair.generate().publicKey;
const SOL_PRICE = 150n * 10n ** 12n;

/** A real initialized mint account's bytes, with these decimals. */
const mintData = (decimals: number): Buffer => {
    const data = Buffer.alloc(MINT_SIZE);
    MintLayout.encode(
        {
            mintAuthorityOption: 0,
            mintAuthority: PublicKey.default,
            supply: 0n,
            decimals,
            isInitialized: true,
            freezeAuthorityOption: 0,
            freezeAuthority: PublicKey.default,
        },
        data,
    );
    return data;
};

interface SetupOptions {
    network?: Network;
    account?: { owner: PublicKey; data: Buffer } | null;
}

const setup = ({
    network = Network.DEVNET,
    account = { owner: TOKEN_PROGRAM_ID, data: mintData(5) },
}: SetupOptions = {}) => {
    const tokenPrices = jest.fn().mockResolvedValue({
        [NATIVE_MINT.toBase58()]: SOL_PRICE,
        [BONK.toBase58()]: 10n ** 9n,
    });
    const cost = jest
        .fn()
        .mockResolvedValue({ inBaseUnits: 42n, premiumBps: 7 });
    const getAccountInfo = jest.fn().mockResolvedValue(
        account && {
            ...account,
            executable: false,
            lamports: 1,
            rentEpoch: 0,
        },
    );
    const service = new TokensService(
        {
            findUnique: jest.fn().mockResolvedValue({
                network,
                status: IntentStatus.OPEN,
                usdcTargetMinor: 10_000_000n,
                usdcReceivedMinor: 0n,
            }),
        } as unknown as InvoiceRepo,
        { tokenPrices } as unknown as MarketDataService,
        {} as TokenSafetyService,
        { cost } as unknown as TokenCostService,
        {
            run: (op: (c: unknown) => Promise<unknown>) =>
                op({ getAccountInfo }),
        } as unknown as MainnetConnection,
    );
    const costOf = (mint: string) =>
        service.costOf(mint, { intentId: INTENT, owner });
    return { costOf, tokenPrices, cost, getAccountInfo };
};

describe('TokensService.costOf, devnet', () => {
    it('prices devnet USDC at par with no CoinGecko or RPC call', async () => {
        const { costOf, tokenPrices, cost, getAccountInfo } = setup();
        await costOf(USDC_MINT.DEVNET);
        expect(tokenPrices).not.toHaveBeenCalled();
        expect(getAccountInfo).not.toHaveBeenCalled();
        expect(cost).toHaveBeenCalledWith(
            expect.objectContaining({
                priceUsdScaled: USDC_PRICE_USD_SCALED,
                decimals: 6,
            }),
        );
    });

    it('prices native SOL at the mainnet rate with 9 decimals', async () => {
        const { costOf, cost } = setup();
        await costOf(NATIVE_MINT.toBase58());
        expect(cost).toHaveBeenCalledWith(
            expect.objectContaining({ priceUsdScaled: SOL_PRICE, decimals: 9 }),
        );
    });

    it('refuses any other mint: devnet settles only SOL and USDC', async () => {
        const { costOf, cost } = setup();
        await expect(costOf(BONK.toBase58())).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
        expect(cost).not.toHaveBeenCalled();
    });
});

describe('TokensService.costOf, mainnet', () => {
    it.each([TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID])(
        'reads decimals from a mint owned by %s',
        async (program) => {
            const { costOf, cost } = setup({
                network: Network.MAINNET,
                account: { owner: program, data: mintData(5) },
            });
            await expect(costOf(BONK.toBase58())).resolves.toMatchObject({
                inBaseUnits: '42',
                premiumBps: 7,
            });
            expect(cost).toHaveBeenCalledWith(
                expect.objectContaining({ decimals: 5 }),
            );
        },
    );

    it.each<[string, { owner: PublicKey; data: Buffer } | null]>([
        ['a missing account', null],
        [
            'a mint-sized account owned by another program',
            { owner: SystemProgram.programId, data: mintData(5) },
        ],
    ])('refuses %s with VALIDATION', async (_, account) => {
        const { costOf, cost } = setup({ network: Network.MAINNET, account });
        await expect(costOf(BONK.toBase58())).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
        expect(cost).not.toHaveBeenCalled();
    });
});
