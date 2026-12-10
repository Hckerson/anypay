import { Injectable } from '@nestjs/common';
import { Network } from '../../../../generated/prisma/enums';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import { premiumBps, usdcToTokenBaseUnits } from '../../../lib/money';
import { valueUsdMicro } from '../../../lib/valuation';
import { RoutingService } from '../routing/routing.service';

export interface RoutedCost {
    inBaseUnits: bigint;
    premiumBps: number;
}

export interface CostInput {
    network: Network;
    mint: string;
    owner: string;
    decimals: number;
    priceUsdScaled: bigint;
    remainingUsdcMinor: bigint;
}

/**
 * G2 routed cost (BR-13): what selling this token for the bill really costs.
 * cost = Jupiter ExactOut(mint → remaining USDC).inAmount × CoinGecko spot;
 * premium = cost / bill − 1. Devnet pays by direct transfer at spot, so its premium is 0.
 */
@Injectable()
export class TokenCostService {
    constructor(private readonly routing: RoutingService) {}

    async cost(input: CostInput): Promise<RoutedCost> {
        const { network, mint, remainingUsdcMinor } = input;
        if (network === Network.DEVNET || mint === USDC_MINT[Network.MAINNET]) {
            return {
                inBaseUnits:
                    mint === USDC_MINT[network]
                        ? remainingUsdcMinor
                        : usdcToTokenBaseUnits(
                              remainingUsdcMinor,
                              input.priceUsdScaled,
                              input.decimals,
                          ),
                premiumBps: 0,
            };
        }
        const { inAmount } = await this.routing.quoteExactOut({
            inputMint: mint,
            outUsdcMinor: remainingUsdcMinor,
            taker: input.owner,
        });
        const costUsdMicro = valueUsdMicro(
            inAmount,
            input.priceUsdScaled,
            input.decimals,
        );
        return {
            inBaseUnits: inAmount,
            premiumBps: premiumBps(costUsdMicro, remainingUsdcMinor),
        };
    }

    /** True when a cost lookup failed because no route exists ("Can't swap"), not an outage. */
    isUnroutable(error: unknown): boolean {
        return (
            error instanceof PayError &&
            error.code === PayErrorCode.ROUTE_UNAVAILABLE
        );
    }
}
