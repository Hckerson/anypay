import { Injectable } from '@nestjs/common';
import { NATIVE_MINT } from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import { z } from 'zod';
import { Network } from '../../../../generated/prisma/enums';
import { USDC_DECIMALS } from '../../../common/enums/money';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    SOL_DECIMALS,
    SOL_FEE_HEADROOM_LAMPORTS,
    USDC_PRICE_USD_SCALED,
} from '../../../common/enums/checkout';
import { DEVNET_TOKEN_LABEL } from '../../../common/enums/market';
import { CoinGeckoMarketService } from '../market/market.service';
import type { WalletHolding } from '../market/market.port';
import { DevnetConnection } from '../settlement/devnet-connection';

const parsedAmountSchema = z.object({
    info: z.object({
        tokenAmount: z.object({ amount: z.string().regex(/^\d+$/) }),
    }),
});

/** Base units in a jsonParsed SPL token account; anything unexpected counts as zero. */
const parsedTokenAmount = (parsed: unknown): bigint => {
    const result = parsedAmountSchema.safeParse(parsed);
    return result.success ? BigInt(result.data.info.tokenAmount.amount) : 0n;
};

/** What a buyer's wallet holds, priced: CoinGecko on mainnet, the devnet RPC on devnet. */
@Injectable()
export class HoldingsService {
    constructor(
        private readonly market: CoinGeckoMarketService,
        private readonly devnet: DevnetConnection,
    ) {}

    async of(owner: PublicKey, network: Network): Promise<WalletHolding[]> {
        return network === Network.MAINNET
            ? this.market.walletBalances(owner.toBase58())
            : this.devnetHoldings(owner);
    }

    /**
     * Devnet settles only native SOL and devnet USDC (BR-5). Balances come from the devnet
     * RPC; SOL is priced at the real mainnet CoinGecko rate (BR-8), USDC is the unit of account.
     * The SOL fee headroom is held back so "covers" never promises lamports the fee needs.
     */
    private async devnetHoldings(owner: PublicKey): Promise<WalletHolding[]> {
        const usdcMint = new PublicKey(USDC_MINT[Network.DEVNET]);
        const [lamports, usdcAccounts, solMarket] = await Promise.all([
            this.devnet.run((c) => c.getBalance(owner, 'confirmed')),
            this.devnet.run((c) =>
                c.getParsedTokenAccountsByOwner(
                    owner,
                    { mint: usdcMint },
                    'confirmed',
                ),
            ),
            this.market
                .tokenMarkets([NATIVE_MINT.toBase58()])
                .then((m) => m[NATIVE_MINT.toBase58()] ?? null),
        ]);
        const usdc = usdcAccounts.value.reduce(
            (sum, { account }) => sum + parsedTokenAmount(account.data.parsed),
            0n,
        );
        const spendable = BigInt(lamports) - SOL_FEE_HEADROOM_LAMPORTS;
        const holdings: WalletHolding[] = [];
        if (spendable > 0n) {
            holdings.push({
                mint: NATIVE_MINT.toBase58(),
                ...DEVNET_TOKEN_LABEL.SOL,
                decimals: SOL_DECIMALS,
                balanceBaseUnits: spendable,
                market: solMarket,
            });
        }
        if (usdc > 0n) {
            holdings.push({
                mint: usdcMint.toBase58(),
                ...DEVNET_TOKEN_LABEL.USDC,
                decimals: USDC_DECIMALS,
                balanceBaseUnits: usdc,
                market: {
                    priceUsdScaled: USDC_PRICE_USD_SCALED,
                    change24hBps: null,
                    reserveUsdMicro: null,
                },
            });
        }
        return holdings;
    }
}
