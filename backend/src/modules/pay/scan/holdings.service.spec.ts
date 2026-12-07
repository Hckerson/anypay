import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair, PublicKey } from '@solana/web3.js';
import { Network } from '../../../../generated/prisma/enums';
import { USDC_MINT } from '../../../common/enums/solana';
import { USDC_PRICE_USD_SCALED } from '../../../common/enums/checkout';
import type { MarketDataService } from '../market/market.port';
import type { ChainReader } from '../settlement/chain-reader.service';
import { HoldingsService } from './holdings.service';

const owner = Keypair.generate().publicKey;
const SOL = NATIVE_MINT.toBase58();
const SOL_MARKET = {
    priceUsdScaled: 150n * 10n ** 12n,
    change24hBps: 0,
    reserveUsdMicro: null,
};

const setup = (lamports: bigint, usdc: bigint) => {
    const market = {
        walletBalances: jest.fn().mockResolvedValue([]),
        tokenMarkets: jest.fn().mockResolvedValue({ [SOL]: SOL_MARKET }),
    };
    const chain = {
        balanceOf: jest.fn((_: PublicKey, mint: PublicKey) =>
            Promise.resolve(mint.equals(NATIVE_MINT) ? lamports : usdc),
        ),
    };
    const service = new HoldingsService(
        market as unknown as MarketDataService,
        chain as unknown as ChainReader,
    );
    return { service, market, chain };
};

describe('HoldingsService', () => {
    it('mainnet: the CoinGecko wallet balances, with no devnet RPC read', async () => {
        const { service, market, chain } = setup(1n, 1n);
        await service.of(owner, Network.MAINNET);
        expect(market.walletBalances).toHaveBeenCalledWith(owner.toBase58());
        expect(chain.balanceOf).not.toHaveBeenCalled();
    });

    it('devnet: the true SOL balance (no headroom held back) and USDC at par', async () => {
        const { service } = setup(1_000_000_000n, 25_000_000n);
        await expect(service.of(owner, Network.DEVNET)).resolves.toEqual([
            expect.objectContaining({
                mint: SOL,
                balanceBaseUnits: 1_000_000_000n,
                decimals: 9,
                market: SOL_MARKET,
            }),
            expect.objectContaining({
                mint: USDC_MINT.DEVNET,
                balanceBaseUnits: 25_000_000n,
                decimals: 6,
                market: expect.objectContaining({
                    priceUsdScaled: USDC_PRICE_USD_SCALED,
                }) as unknown,
            }),
        ]);
    });

    it('devnet: reads USDC from the ATA through ChainReader, on devnet', async () => {
        const { service, chain } = setup(0n, 5n);
        await service.of(owner, Network.DEVNET);
        expect(chain.balanceOf).toHaveBeenCalledWith(
            owner,
            new PublicKey(USDC_MINT.DEVNET),
            Network.DEVNET,
        );
    });

    it('devnet: leaves out empty balances', async () => {
        const { service } = setup(0n, 0n);
        await expect(service.of(owner, Network.DEVNET)).resolves.toEqual([]);
    });
});
