import { NATIVE_MINT } from '@solana/spl-token';
import {
    SOL_DECIMALS,
    SOL_FEE_HEADROOM_LAMPORTS,
} from '../../../common/enums/checkout';
import { USDC_MINT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import { usdcToTokenBaseUnits } from '../../../lib/money';
import { valueUsdMicro } from '../../../lib/valuation';

export const DEVNET_SOL = NATIVE_MINT.toBase58();
export const DEVNET_USDC = USDC_MINT[Network.DEVNET];

/** The chain reads a devnet plan is sized from, as the devnet funding checks see them. */
export interface DevnetWallet {
    /** Devnet USDC, minor units. */
    usdc: bigint;
    lamports: bigint;
    /** Rent-exempt minimum of an empty account: a payer that spends lamports keeps it. */
    rentExempt: bigint;
    /** Rent of the vendor's USDC account when it does not exist yet, else 0. */
    vendorAtaRent: bigint;
    vendorLamports: bigint;
}

export interface DevnetLeg {
    mint: string;
    /** This leg's share of the bill, USDC minor units. */
    outUsdcMinor: bigint;
}

export interface DevnetPick {
    /** Spending order. */
    legs: DevnetLeg[];
    /** 0n = covered; otherwise what the legs leave unpaid. */
    shortUsdcMinor: bigint;
}

const min = (a: bigint, b: bigint) => (a < b ? a : b);

const leg = (mint: string, outUsdcMinor: bigint): DevnetLeg => ({
    mint,
    outUsdcMinor,
});

const paid = (legs: DevnetLeg[]) =>
    legs.reduce((t, l) => t + l.outUsdcMinor, 0n);

/** A USDC leg pays its own fee and any new vendor account in SOL (devnetTokenShortfall). */
const usdcUsable = (w: DevnetWallet): boolean =>
    w.lamports >= SOL_FEE_HEADROOM_LAMPORTS + w.vendorAtaRent + w.rentExempt;

/** Unsponsored devnet USDC alone pays the bill: no SOL price is needed. */
export const usdcCovers = (target: bigint, w: DevnetWallet): boolean =>
    usdcUsable(w) && w.usdc >= target;

/**
 * The most USDC a SOL leg can pay, net of the payer's rent and each leg's fee headroom; beside
 * a USDC leg also the vendor's new USDC account (the batch's joint check, assertDevnetBatchFundable).
 */
const solCap = (w: DevnetWallet, price: bigint, withUsdc: boolean): bigint => {
    const reserve =
        w.rentExempt +
        SOL_FEE_HEADROOM_LAMPORTS * (withUsdc ? 2n : 1n) +
        (withUsdc ? w.vendorAtaRent : 0n);
    // Rounded down, so the lamports quoted for it (rounded up) stay within the balance.
    return w.lamports > reserve
        ? valueUsdMicro(w.lamports - reserve, price, SOL_DECIMALS)
        : 0n;
};

/**
 * Unsponsored: devnet USDC alone if it covers, else USDC topped up with SOL, else SOL alone.
 * When none covers, the option that pays the most, with what it leaves unpaid. A SOL leg
 * that would leave an empty vendor wallet below rent exemption is never planned
 * (AMOUNT_TOO_SMALL). `solPrice` is null when SOL can't pay (no price was needed).
 */
export const pickDevnet = (
    target: bigint,
    w: DevnetWallet,
    solPrice: bigint | null,
): DevnetPick => {
    const usdc = usdcUsable(w) ? w.usdc : 0n;
    if (usdc >= target) {
        return { legs: [leg(DEVNET_USDC, target)], shortUsdcMinor: 0n };
    }
    const solShare = (want: bigint, withUsdc: boolean): bigint => {
        if (solPrice === null) return 0n;
        const share = min(want, solCap(w, solPrice, withUsdc));
        const tooSmall =
            w.vendorLamports === 0n &&
            usdcToTokenBaseUnits(share, solPrice, SOL_DECIMALS) < w.rentExempt;
        return share > 0n && !tooSmall ? share : 0n;
    };
    const options: DevnetLeg[][] = [];
    if (usdc > 0n) {
        const sol = solShare(target - usdc, true);
        options.push([
            leg(DEVNET_USDC, usdc),
            ...(sol > 0n ? [leg(DEVNET_SOL, sol)] : []),
        ]);
    }
    const alone = solShare(target, false);
    if (alone > 0n) options.push([leg(DEVNET_SOL, alone)]);
    const best =
        options.find((o) => paid(o) === target) ??
        options.reduce<DevnetLeg[]>((b, o) => (paid(o) > paid(b) ? o : b), []);
    return { legs: best, shortUsdcMinor: target - paid(best) };
};

/**
 * Sponsored: one devnet USDC leg (the sponsored builders take USDC only), its share net of
 * the relayer's reimbursement, which leaves the same USDC balance.
 */
export const pickSponsoredDevnet = (
    target: bigint,
    usdc: bigint,
    reimbursement: bigint,
): DevnetPick => {
    const out = min(target, usdc > reimbursement ? usdc - reimbursement : 0n);
    return {
        legs: out > 0n ? [leg(DEVNET_USDC, out)] : [],
        shortUsdcMinor: target - out,
    };
};
