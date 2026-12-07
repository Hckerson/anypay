import { toTokenInfo } from './token-info.mapper';
import { tokenInfoSchema } from './coingecko.schema';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';

describe('toTokenInfo', () => {
    it('reads safety signals, keeping unknowns as null', () => {
        const info = toTokenInfo({
            data: {
                attributes: {
                    address: BONK,
                    name: 'Bonk',
                    symbol: 'BONK',
                    image_url: 'https://img.test/bonk.png',
                    gt_score: '72.75',
                    mint_authority: 'no',
                    freeze_authority:
                        '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin',
                    is_honeypot: 'unknown',
                    holders: { distribution_percentage: { top_10: '32.9547' } },
                },
            },
        });
        expect(info).toEqual({
            mint: BONK,
            name: 'Bonk',
            symbol: 'BONK',
            imageUrl: 'https://img.test/bonk.png',
            gtScore: 72.75,
            mintAuthority: false,
            freezeAuthority: true,
            honeypot: null,
            top10Bps: 3_295,
        });
    });

    it('reads a malformed score or holder share as not reported', () => {
        const info = toTokenInfo(
            tokenInfoSchema.parse({
                data: {
                    attributes: {
                        address: BONK,
                        gt_score: 'N/A',
                        holders: { distribution_percentage: { top_10: '' } },
                    },
                },
            }),
        );
        expect(info.gtScore).toBeNull();
        expect(info.top10Bps).toBeNull();
    });
});
