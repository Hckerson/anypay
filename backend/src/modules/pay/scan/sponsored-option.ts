import { NATIVE_MINT } from '@solana/spl-token';
import { BPS_DENOMINATOR } from '../../../common/enums/money';
import {
    MAX_COMPUTE_UNIT_LIMIT,
    SPONSORED_MAX_UNIT_PRICE,
    USDC_MINT,
} from '../../../common/enums/solana';
import { covers } from '../../../lib/funding';
import { ceilDiv } from '../../../lib/money';
import { reimbursementFor } from '../settlement/sponsorship';
import {
    type FundingContext,
    type ScanSponsor,
    spotInBaseUnits,
} from './funding-context';
import type { PricedHolding } from './token-option';

const NATIVE = NATIVE_MINT.toBase58();

const isUsdc = (mint: string): boolean =>
    mint === USDC_MINT.DEVNET || mint === USDC_MINT.MAINNET;

/**
 * USDC the relayer would be owed, sized as the sponsored builders size it: a direct USDC
 * payment repays signatures + a missing vendor account; a swap is sized at its compute
 * ceiling and also repays a missing buyer USDC account.
 */
export const scanReimbursement = (
    ctx: FundingContext,
    sponsor: ScanSponsor,
    direct: boolean,
): bigint => {
    const vendorRent = ctx.vendorHasUsdcAccount ? 0n : ctx.tokenAccountRent;
    const ownerRent =
        direct || sponsor.ownerHasUsdcAccount ? 0n : ctx.tokenAccountRent;
    return reimbursementFor(
        {
            unitLimit: direct ? 0n : MAX_COMPUTE_UNIT_LIMIT,
            unitPrice: direct ? 0n : SPONSORED_MAX_UNIT_PRICE,
            rentLamports: vendorRent + ownerRent,
        },
        sponsor.solPriceUsdScaled,
    );
};

/**
 * Payable with the network fee covered: an SPL token (never SOL, which pays its own fee)
 * whose balance covers the bill + reimbursement, padded as the quote pads a swap. With a
 * routed input for `remaining`, it scales that; otherwise it estimates at spot.
 */
export const coversSponsored = (
    ctx: FundingContext,
    sponsor: ScanSponsor,
    h: PricedHolding,
    remaining: bigint,
    routedIn: bigint | null = null,
): boolean => {
    if (h.mint === NATIVE) return false;
    const direct = isUsdc(h.mint);
    const owed = remaining + scanReimbursement(ctx, sponsor, direct);
    const input =
        routedIn === null
            ? spotInBaseUnits(h, owed)
            : ceilDiv(routedIn * owed, remaining);
    const amount = direct
        ? input
        : ceilDiv(
              input * BigInt(BPS_DENOMINATOR + ctx.padBps),
              BigInt(BPS_DENOMINATOR),
          );
    return covers({ kind: 'sponsored', tokens: h.balanceBaseUnits, amount });
};
