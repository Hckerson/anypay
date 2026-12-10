import { NATIVE_MINT } from '@solana/spl-token';
import { Network } from '../../../generated/prisma/enums';
import { USDC_MINT } from './solana';

export const DEFAULT_PUBLIC_API_URL = 'http://localhost:5000';

/** Solana Actions spec version our action responses follow. */
export const ACTION_VERSION = '2.4';

/** Action routes (under the API prefix) that answer any origin, per the Actions spec. */
export const ACTIONS_ROUTE_PREFIXES: readonly string[] = [
    'actions/',
    'solana-pay/',
];

/** `actions.json` lives at the domain root, outside the API prefix. */
export const ACTIONS_JSON_PATH = 'actions.json';

export const ACTIONS_PATH = 'actions';

export const ACTION_PAY_PATH = `${ACTIONS_PATH}/pay`;

export const ACTION_ICON_PATH = `${ACTIONS_PATH}/icon.svg`;

export const SOLANA_PAY_PATH = 'solana-pay';

export const SVG_CONTENT_TYPE = 'image/svg+xml';

export const ACTION_ICON_CACHE_CONTROL = 'public, max-age=86400';

export const ACTION_TITLE = 'AnyPay';

export const SOLANA_PAY_LABEL = 'AnyPay';

/** The interstitial that renders a Blink for any action URL (works without registry approval). */
export const DIAL_TO_URL = 'https://dial.to/';

export const BLINK_ACTION_PROTOCOL = 'solana-action:';

export const SOLANA_PAY_PROTOCOL = 'solana:';

/** dial.to `cluster` query value per network. */
export const DIAL_TO_CLUSTER: Record<Network, string> = {
    [Network.DEVNET]: 'devnet',
    [Network.MAINNET]: 'mainnet',
};

/** `BLOCKCHAIN_IDS` key in `@solana/actions` per network. */
export const ACTION_CHAIN: Record<Network, 'devnet' | 'mainnet'> = {
    [Network.DEVNET]: 'devnet',
    [Network.MAINNET]: 'mainnet',
};

/** Query parameter naming the token a Blink or Solana Pay request pays with. */
export const MINT_QUERY_PARAM = 'mint';

/** AnyPay mark served as the Blink icon: a rounded square with an "A". */
export const ACTION_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#0f172a"/><path d="M256 104 392 408h-62l-28-66H210l-28 66h-62zm0 92-30 84h60z" fill="#22c55e"/></svg>`;

/** Token a Solana Pay QR pays with when the URL names none: devnet faucets hand out SOL. */
export const SOLANA_PAY_DEFAULT_MINT: Record<Network, string> = {
    [Network.DEVNET]: NATIVE_MINT.toBase58(),
    [Network.MAINNET]: USDC_MINT[Network.MAINNET],
};

export const ACTION_PAY_LABEL = 'Pay';

export const ACTION_OTHER_TOKEN_LABEL = 'Pay with another token';

export const ACTION_MINT_PARAM_LABEL = 'Token mint address';

/** Response header carrying the Actions spec version, set on every action response, errors too. */
export const ACTION_VERSION_HEADER = 'X-Action-Version';

/** Per-IP POSTs a minute to a Blink or Solana Pay route: each one can quote and book a row. */
export const ACTION_POST_THROTTLE_LIMIT = 10;

/** Signature-less PENDING payments an invoice may hold inside the verify window; more is refused. */
export const WALLET_REQUEST_MAX_OPEN = 5;

/** Cache key prefix of a wallet request's quote, reused while unexpired for the same buyer and token. */
export const WALLET_QUOTE_CACHE_PREFIX = 'wallet-quote:';

/** Shown after the wallet signs: the payment is sent, not yet confirmed. */
export const ACTION_SENT_MESSAGE =
    'Payment sent. The receipt appears once the network confirms it.';

/** A mainnet invoice while live payments are off. */
export const ACTION_LIVE_DISABLED_MESSAGE =
    'Payments for this invoice are not open yet. Try again later.';
