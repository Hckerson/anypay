import { NATIVE_MINT } from '@solana/spl-token';
import type { LinkedAction } from '@solana/actions';
import { Network } from '../../../../generated/prisma/enums';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    ACTION_MINT_PARAM_LABEL,
    ACTION_OTHER_TOKEN_LABEL,
    ACTION_PAY_LABEL,
    ACTION_PAY_PATH,
    MINT_QUERY_PARAM,
} from '../../../common/enums/actions';
import { API_PREFIX } from '../../../openapi';

/** Fixed buttons per network: devnet settles only SOL or devnet USDC (BR-5). */
const BUTTONS: Record<Network, { symbol: string; mint: string }[]> = {
    [Network.DEVNET]: [
        { symbol: 'SOL', mint: NATIVE_MINT.toBase58() },
        { symbol: 'USDC', mint: USDC_MINT[Network.DEVNET] },
    ],
    [Network.MAINNET]: [
        { symbol: 'USDC', mint: USDC_MINT[Network.MAINNET] },
        { symbol: 'SOL', mint: NATIVE_MINT.toBase58() },
    ],
};

/** The Blink's buttons for an invoice: one per settlement token, plus any-token on mainnet. */
export const blinkActions = (
    intentId: string,
    network: Network,
): LinkedAction[] => {
    const href = (mint: string) =>
        `/${API_PREFIX}/${ACTION_PAY_PATH}/${intentId}?${MINT_QUERY_PARAM}=${mint}`;
    const actions: LinkedAction[] = BUTTONS[network].map((b) => ({
        type: 'transaction',
        label: `${ACTION_PAY_LABEL} with ${b.symbol}`,
        href: href(b.mint),
    }));
    // Mainnet swaps any token to USDC, so the long tail gets its own input.
    if (network === Network.MAINNET) {
        actions.push({
            type: 'transaction',
            label: ACTION_OTHER_TOKEN_LABEL,
            href: href(`{${MINT_QUERY_PARAM}}`),
            parameters: [
                {
                    name: MINT_QUERY_PARAM,
                    label: ACTION_MINT_PARAM_LABEL,
                    required: true,
                },
            ],
        });
    }
    return actions;
};
