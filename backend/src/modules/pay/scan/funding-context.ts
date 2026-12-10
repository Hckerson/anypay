import { NATIVE_MINT } from '@solana/spl-token';
import { BPS_DENOMINATOR } from '../../../common/enums/money';
import { USDC_MINT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import {
    type FundingCheck,
    covers,
    mainnetTokensNeeded,
} from '../../../lib/funding';
import { ceilDiv, usdcToTokenBaseUnits } from '../../../lib/money';
import type { Candidate, PricedHolding } from './token-option';

/** The wallet and vendor facts a scan reads once, so every option is judged by the quote's rules. */
export interface FundingContext {
    network: Network;
    /** The buyer's lamports. */
    lamports: bigint;
    /** Rent-exempt minimum of an empty account: the payer keeps it. */
    rentExempt: bigint;
    /** Rent of one classic token account (vendor USDC ATA, wSOL ATA). */
    tokenAccountRent: bigint;
    vendorLamports: bigint;
    vendorHasUsdcAccount: boolean;
    /** Mainnet: the swap input pad the builder's first attempt adds. */
    padBps: number;
    /** Mainnet: estimated fee + tip for a swap. */
    feeEstimate: bigint;
    /** Set when the relayer would sponsor this wallet now; null when sponsoring is off or refused. */
    sponsor: ScanSponsor | null;
}

/** What judging a sponsored option needs: the reimbursement's SOL rate and the buyer's USDC account. */
export interface ScanSponsor {
    /** CoinGecko's SOL price, USD × 10^PRICE_USD_SCALE. */
    solPriceUsdScaled: bigint;
    ownerHasUsdcAccount: boolean;
}

const NATIVE = NATIVE_MINT.toBase58();

/** Spot estimate of the input needed for `remaining` USDC, when no routed cost is known. */
export const spotInBaseUnits = (h: PricedHolding, remaining: bigint): bigint =>
    h.mint === USDC_MINT.DEVNET || h.mint === USDC_MINT.MAINNET
        ? remaining
        : usdcToTokenBaseUnits(remaining, h.market.priceUsdScaled, h.decimals);

/** The lib/funding check paying `inBaseUnits` of this holding would face at quote time. */
export const fundingCheckFor = (
    ctx: FundingContext,
    h: PricedHolding,
    inBaseUnits: bigint,
): FundingCheck => {
    const vendorAtaRent = ctx.vendorHasUsdcAccount ? 0n : ctx.tokenAccountRent;
    const native = h.mint === NATIVE;
    if (ctx.network === Network.DEVNET) {
        return native
            ? {
                  kind: 'devnetSol',
                  lamports: ctx.lamports,
                  amount: inBaseUnits,
                  vendorLamports: ctx.vendorLamports,
                  rentExempt: ctx.rentExempt,
              }
            : {
                  kind: 'devnetToken',
                  tokens: h.balanceBaseUnits,
                  lamports: ctx.lamports,
                  amount: inBaseUnits,
                  vendorAtaRent,
                  rentExempt: ctx.rentExempt,
              };
    }
    const direct = h.mint === USDC_MINT.MAINNET;
    return {
        kind: 'mainnet',
        nativeInput: native,
        // A swap spends the padded input; a direct USDC transfer spends exactly the bill.
        inBaseUnits: direct
            ? inBaseUnits
            : ceilDiv(
                  inBaseUnits * BigInt(BPS_DENOMINATOR + ctx.padBps),
                  BigInt(BPS_DENOMINATOR),
              ),
        feeLamports: ctx.feeEstimate,
        tipLamports: 0n,
        // Paying in SOL wraps it first, in a wSOL account the buyer funds up front.
        missingAtaRent: vendorAtaRent + (native ? ctx.tokenAccountRent : 0n),
        rentExempt: ctx.rentExempt,
        lamports: ctx.lamports,
        tokens: native ? 0n : h.balanceBaseUnits,
    };
};

/** COVERS, or why not: NEEDS_SOL when the token amount is there and only lamports fall short. */
export enum FundingVerdict {
    COVERS = 'COVERS',
    NEEDS_SOL = 'NEEDS_SOL',
    SHORT = 'SHORT',
}

const tokensSuffice = (check: FundingCheck): boolean => {
    switch (check.kind) {
        case 'mainnet':
            return (
                !check.nativeInput && check.tokens >= mainnetTokensNeeded(check)
            );
        case 'devnetToken':
        case 'sponsored':
            return check.tokens >= check.amount;
        case 'devnetSol':
            // Paying in SOL, a lamport shortfall is a shortfall of the token itself.
            return false;
    }
};

export const fundingVerdict = (
    ctx: FundingContext,
    h: PricedHolding,
    inBaseUnits: bigint,
): FundingVerdict => {
    const check = fundingCheckFor(ctx, h, inBaseUnits);
    if (covers(check)) return FundingVerdict.COVERS;
    return tokensSuffice(check)
        ? FundingVerdict.NEEDS_SOL
        : FundingVerdict.SHORT;
};

export const coversWith = (
    ctx: FundingContext,
    h: PricedHolding,
    inBaseUnits: bigint,
): boolean => fundingVerdict(ctx, h, inBaseUnits) === FundingVerdict.COVERS;

/** Re-judges a candidate on `inBaseUnits` of its token: covers, or needs SOL, or neither. */
export const judge = (
    ctx: FundingContext,
    c: Candidate,
    inBaseUnits: bigint,
): void => {
    const verdict = fundingVerdict(ctx, c.holding, inBaseUnits);
    c.covers = verdict === FundingVerdict.COVERS;
    c.needsSol = verdict === FundingVerdict.NEEDS_SOL;
};
