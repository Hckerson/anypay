import { SOL_FEE_HEADROOM_LAMPORTS } from '../../../common/enums/checkout';
import {
    DEVNET_SOL,
    DEVNET_USDC,
    type DevnetWallet,
    pickDevnet,
    pickSponsoredDevnet,
    usdcCovers,
} from './devnet-pick';

const RENT = 890_880n;
const ATA_RENT = 2_039_280n;
/** $100 per SOL: 1 USDC minor = 10 lamports. */
const PRICE = 100n * 10n ** 12n;
const SOL = 1_000_000_000n;

const wallet = (w: Partial<DevnetWallet> = {}): DevnetWallet => ({
    usdc: 0n,
    lamports: SOL,
    rentExempt: RENT,
    vendorAtaRent: ATA_RENT,
    vendorLamports: 1n,
    ...w,
});

const legs = (...l: [string, bigint][]) =>
    l.map(([mint, outUsdcMinor]) => ({ mint, outUsdcMinor }));

describe('pickDevnet', () => {
    it('pays with devnet USDC alone when it covers, without a SOL price', () => {
        const w = wallet({ usdc: 5_000_000n });

        expect(usdcCovers(4_000_000n, w)).toBe(true);
        expect(pickDevnet(4_000_000n, w, null)).toEqual({
            legs: legs([DEVNET_USDC, 4_000_000n]),
            shortUsdcMinor: 0n,
        });
    });

    it('spends the USDC first and tops it up with SOL', () => {
        expect(
            pickDevnet(4_000_000n, wallet({ usdc: 1_500_000n }), PRICE),
        ).toEqual({
            legs: legs([DEVNET_USDC, 1_500_000n], [DEVNET_SOL, 2_500_000n]),
            shortUsdcMinor: 0n,
        });
    });

    it('pays with SOL alone when the wallet holds no USDC', () => {
        expect(pickDevnet(4_000_000n, wallet(), PRICE)).toEqual({
            legs: legs([DEVNET_SOL, 4_000_000n]),
            shortUsdcMinor: 0n,
        });
    });

    it('leaves out USDC the wallet has no SOL to send', () => {
        const w = wallet({ usdc: 9_000_000n, lamports: RENT });

        expect(usdcCovers(1_000_000n, w)).toBe(false);
        expect(pickDevnet(1_000_000n, w, PRICE)).toEqual({
            legs: [],
            shortUsdcMinor: 1_000_000n,
        });
    });

    it('is short by what USDC and SOL together leave unpaid, net of fees and rent', () => {
        // SOL left after the payer's rent, two fee headrooms and the vendor's USDC account.
        const lamports =
            RENT + 2n * SOL_FEE_HEADROOM_LAMPORTS + ATA_RENT + 20_000_000n;
        const pick = pickDevnet(
            10_000_000n,
            wallet({ usdc: 3_000_000n, lamports }),
            PRICE,
        );

        expect(pick.legs).toEqual(
            legs([DEVNET_USDC, 3_000_000n], [DEVNET_SOL, 2_000_000n]),
        );
        expect(pick.shortUsdcMinor).toBe(5_000_000n);
    });

    it("pays with SOL alone when a SOL top-up would be below an empty vendor wallet's rent", () => {
        const pick = pickDevnet(
            1_000_000n,
            wallet({ usdc: 999_990n, vendorLamports: 0n }),
            PRICE,
        );

        // A 10-minor top-up is 100 lamports, below rent (AMOUNT_TOO_SMALL); SOL alone covers.
        expect(pick).toEqual({
            legs: legs([DEVNET_SOL, 1_000_000n]),
            shortUsdcMinor: 0n,
        });
    });
});

describe('pickSponsoredDevnet', () => {
    it('pays the bill in USDC when it also covers the reimbursement', () => {
        expect(pickSponsoredDevnet(4_000_000n, 5_000_000n, 400_000n)).toEqual({
            legs: legs([DEVNET_USDC, 4_000_000n]),
            shortUsdcMinor: 0n,
        });
    });

    it('is short by what the USDC, net of the reimbursement, leaves unpaid', () => {
        expect(pickSponsoredDevnet(4_000_000n, 1_000_000n, 400_000n)).toEqual({
            legs: legs([DEVNET_USDC, 600_000n]),
            shortUsdcMinor: 3_400_000n,
        });
        expect(pickSponsoredDevnet(4_000_000n, 300_000n, 400_000n)).toEqual({
            legs: [],
            shortUsdcMinor: 4_000_000n,
        });
    });
});
