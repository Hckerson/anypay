import { NATIVE_MINT } from '@solana/spl-token';
import { Network } from '../../../../generated/prisma/enums';
import { USDC_MINT } from '../../../common/enums/solana';
import type { RoutingService } from '../routing/routing.service';
import { TokenCostService } from './token-cost.service';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const base = {
    owner: 'owner',
    decimals: 5,
    priceUsdScaled: 20_000_000n, // $0.00002
    remainingUsdcMinor: 10_000_000n, // $10
};

describe('TokenCostService', () => {
    it('prices the routed input at spot to get the premium', async () => {
        // 515,000 BONK at $0.00002 = $10.30 → 3% over a $10 bill.
        const quoteExactOut = jest
            .fn()
            .mockResolvedValue({ inAmount: 51_500_000_000n });
        const service = new TokenCostService({
            quoteExactOut,
        } as unknown as RoutingService);
        await expect(
            service.cost({ ...base, network: Network.MAINNET, mint: BONK }),
        ).resolves.toEqual({ inBaseUnits: 51_500_000_000n, premiumBps: 300 });
        expect(quoteExactOut).toHaveBeenCalledWith({
            inputMint: BONK,
            outUsdcMinor: 10_000_000n,
            taker: 'owner',
        });
    });

    it('needs no route for USDC or devnet transfers', async () => {
        const quoteExactOut = jest.fn();
        const service = new TokenCostService({
            quoteExactOut,
        } as unknown as RoutingService);
        await expect(
            service.cost({
                ...base,
                network: Network.MAINNET,
                mint: USDC_MINT[Network.MAINNET],
                decimals: 6,
            }),
        ).resolves.toEqual({ inBaseUnits: 10_000_000n, premiumBps: 0 });
        await expect(
            service.cost({
                ...base,
                network: Network.DEVNET,
                mint: NATIVE_MINT.toBase58(),
                decimals: 9,
                priceUsdScaled: 200n * 10n ** 12n,
            }),
        ).resolves.toEqual({ inBaseUnits: 50_000_000n, premiumBps: 0 });
        expect(quoteExactOut).not.toHaveBeenCalled();
    });
});
