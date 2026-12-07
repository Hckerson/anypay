import {
    AUTHORITY_RENOUNCED,
    HONEYPOT_UNKNOWN,
} from '../../../common/enums/coingecko';
import { percentToBps } from '../../../lib/valuation';
import type { TokenInfoBody } from './coingecko.schema';
import type { TokenInfo } from './market.port';

const authority = (value: string | null | undefined): boolean | null =>
    value == null
        ? null
        : !AUTHORITY_RENOUNCED.includes(value.trim().toLowerCase());

const honeypot = (
    value: boolean | string | null | undefined,
): boolean | null => {
    if (typeof value === 'boolean') return value;
    if (value == null || value === HONEYPOT_UNKNOWN) return null;
    return value.toLowerCase() === 'true' || value.toLowerCase() === 'yes';
};

/** CoinGecko token info as safety signals; a field it did not report stays null. */
export const toTokenInfo = (body: TokenInfoBody): TokenInfo => {
    const a = body.data.attributes;
    const score = a.gt_score == null ? NaN : Number(a.gt_score);
    return {
        mint: a.address,
        symbol: a.symbol ?? null,
        name: a.name ?? null,
        imageUrl: a.image_url ?? null,
        gtScore: Number.isFinite(score) ? score : null,
        mintAuthority: authority(a.mint_authority),
        freezeAuthority: authority(a.freeze_authority),
        honeypot: honeypot(a.is_honeypot),
        top10Bps: percentToBps(
            a.holders?.distribution_percentage?.top_10 ?? null,
        ),
    };
};
