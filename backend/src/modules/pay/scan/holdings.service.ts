import { Inject, Injectable } from '@nestjs/common';
import { NATIVE_MINT } from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import { Network } from '../../../../generated/prisma/enums';
import { USDC_DECIMALS } from '../../../common/enums/money';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    SOL_DECIMALS,
    USDC_PRICE_USD_SCALED,
} from '../../../common/enums/checkout';
import { DEVNET_TOKEN_LABEL } from '../../../common/enums/market';
import {
    MARKET_DATA_SERVICE,
    type MarketDataService,
    type WalletHolding,
} from '../market/market.port';
import { ChainReader } from '../settlement/chain-reader.service';

/** What a buyer's wallet holds, priced: CoinGecko on mainnet, the devnet RPC on devnet. */
@Injectable()
export class HoldingsService {
    constructor(
        @Inject(MARKET_DATA_SERVICE) private readonly market: MarketDataService,
        private readonly chain: ChainReader,
    ) {}

    async of(owner: PublicKey, network: Network): Promise<WalletHolding[]> {
        return network === Network.MAINNET
            ? this.market.walletBalances(owner.toBase58())
            : this.devnetHoldings(owner);
    }

    /**
     * Devnet settles only native SOL and devnet USDC (BR-5). Balances are read the way the
     * quote reads them (lamports, and the USDC ATA only); SOL is priced at the real mainnet
     * CoinGecko rate (BR-8), USDC is the unit of account. Whether each covers the bill is the
     * scan's call, with lib/funding's rules.
     */
    private async devnetHoldings(owner: PublicKey): Promise<WalletHolding[]> {
        const usdcMint = new PublicKey(USDC_MINT[Network.DEVNET]);
        const native = NATIVE_MINT.toBase58();
        const [lamports, usdc, solMarket] = await Promise.all([
            this.chain.balanceOf(owner, NATIVE_MINT, Network.DEVNET),
            this.chain.balanceOf(owner, usdcMint, Network.DEVNET),
            this.market.tokenMarkets([native]).then((m) => m[native] ?? null),
        ]);
        const holdings: WalletHolding[] = [];
        if (lamports > 0n) {
            holdings.push({
                mint: native,
                ...DEVNET_TOKEN_LABEL.SOL,
                decimals: SOL_DECIMALS,
                balanceBaseUnits: lamports,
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
