import {
    BPS_DENOMINATOR,
    PRICE_USD_SCALE,
    USDC_DECIMALS,
} from '../common/enums/money';
import { SOL_DECIMALS } from '../common/enums/checkout';
import { SPONSOR_MARGIN_BPS } from '../common/enums/solana';
import { ceilDiv } from './money';

/**
 * USDC (minor units) that repays the relayer `lamports` of fees and rent, at `solPriceUsdScaled`
 * (USD per SOL × 10^PRICE_USD_SCALE), plus the margin. Rounded up: the relayer never loses a unit.
 */
export const reimbursementUsdcMinor = (
    lamports: bigint,
    solPriceUsdScaled: bigint,
    marginBps: number = SPONSOR_MARGIN_BPS,
): bigint =>
    ceilDiv(
        lamports * solPriceUsdScaled * BigInt(BPS_DENOMINATOR + marginBps),
        10n ** BigInt(SOL_DECIMALS + PRICE_USD_SCALE - USDC_DECIMALS) *
            BigInt(BPS_DENOMINATOR),
    );
