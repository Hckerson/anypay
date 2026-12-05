/**
 * AnyPay preflight: read-only checks of every external service, using the keys in backend/.env.
 *
 *   pnpm --filter anypay-backend preflight
 *
 * What it answers:
 *   1. CoinGecko: does our key work at Analyst limits, and do the endpoints in the team brief (§6)
 *      return what the product needs?
 *   2. Helius: do the devnet and mainnet RPC URLs answer, and on the right cluster?
 *   3. Jupiter Swap V2: does /build return raw instructions, and where does exact-output work
 *      (the Day-1 question in the brief §7)?
 *
 * Safety: nothing is signed, sent or written, and no key or RPC URL is printed.
 * Optional env: PREVIEW_WALLET (mainnet address for the wallet scan), JUP_TAKER (wallet for Jupiter quotes).
 */
import { Keypair } from '@solana/web3.js';
import { resolve } from 'node:path';

process.loadEnvFile(resolve(__dirname, '../.env'));

const SOL = 'So11111111111111111111111111111111111111112';
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const JUP = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';
const SECRET_VARS = [
    'COINGECKO_API_KEY',
    'JUPITER_API_KEY',
    'SOLANA_DEVNET_RPC_URL',
    'SOLANA_MAINNET_RPC_URL',
];
const CLUSTERS: Record<string, string> = {
    EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG: 'devnet',
    '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d': 'mainnet-beta',
};

type Area = 'CoinGecko' | 'Helius' | 'Jupiter';
type Result = { area: Area; check: string; ok: boolean; detail: string };
type Response = { status: number; ms: number; body: unknown };

const results: Result[] = [];
const record = (
    area: Area,
    check: string,
    ok: boolean,
    detail: string,
): void => {
    results.push({ area, check, ok, detail });
    console.log(`${ok ? '✅' : '❌'} [${area}] ${check}: ${detail}`);
};

const env = (name: string): string => {
    const value = process.env[name]?.trim();
    if (!value) throw new Error(`${name} is empty in backend/.env`);
    return value;
};

/** Replace every secret value with its variable name before anything is printed. */
const redact = (text: string): string =>
    SECRET_VARS.reduce((out, name) => {
        const value = process.env[name]?.trim();
        return value ? out.split(value).join(`<${name}>`) : out;
    }, text).replace(/api-key=[^&\s"]+/gi, 'api-key=<redacted>');

/** Safe deep read of untyped JSON: get(body, 'data', 'attributes', 'gt_score'). */
const get = (value: unknown, ...path: string[]): unknown =>
    path.reduce<unknown>(
        (node, key) =>
            node !== null && typeof node === 'object'
                ? (node as Record<string, unknown>)[key]
                : undefined,
        value,
    );
const str = (value: unknown): string => {
    if (value === undefined || value === null) return 'n/a';
    if (typeof value === 'string') return value;
    if (
        typeof value === 'number' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint'
    )
        return value.toString();
    return JSON.stringify(value);
};
const short = (body: unknown): string => redact(str(body)).slice(0, 220);

async function request(
    url: string,
    headers: Record<string, string>,
    init: RequestInit = {},
): Promise<Response> {
    const started = performance.now();
    const res = await fetch(url, {
        ...init,
        headers: { accept: 'application/json', ...headers },
    });
    const text = await res.text();
    let body: unknown = text.slice(0, 300);
    try {
        body = JSON.parse(text) as unknown;
    } catch {
        // non-JSON error page; keep the first 300 characters
    }
    return {
        status: res.status,
        ms: Math.round(performance.now() - started),
        body,
    };
}

// ───────────────────────────── CoinGecko ─────────────────────────────
async function coingecko(): Promise<void> {
    const base = env('COINGECKO_API_BASE_URL').replace(/\/$/, '');
    const h = { 'x-cg-pro-api-key': env('COINGECKO_API_KEY') };

    const key = await request(`${base}/key`, h);
    const perMin = Number(get(key.body, 'rate_limit_request_per_minute'));
    const monthly = Number(get(key.body, 'monthly_call_credit'));
    // Hackathon keys report plan "Other"; Analyst means 500 req/min and 500k monthly credits.
    record(
        'CoinGecko',
        'key at Analyst limits',
        key.status === 200 && perMin >= 500 && monthly >= 500_000,
        key.status === 200
            ? `plan=${str(get(key.body, 'plan'))}, ${perMin}/min, ${monthly} credits/month, ${str(get(key.body, 'current_remaining_monthly_calls'))} left`
            : `HTTP ${key.status} ${short(key.body)}`,
    );

    const fx = await request(
        `${base}/simple/price?ids=usd-coin,solana&vs_currencies=usd,ngn,eur,gbp`,
        h,
    );
    const ngn = get(fx.body, 'usd-coin', 'ngn');
    record(
        'CoinGecko',
        'simple/price (fiat FX)',
        fx.status === 200 && typeof ngn === 'number',
        fx.status === 200
            ? `1 USDC = ₦${str(ngn)}, 1 SOL = $${str(get(fx.body, 'solana', 'usd'))} (${fx.ms} ms)`
            : `HTTP ${fx.status}`,
    );

    const tp = await request(
        `${base}/onchain/simple/networks/solana/token_price/${[BONK, JUP, USDC].join(',')}?include_24hr_price_change=true&include_total_reserve_in_usd=true`,
        h,
    );
    const prices = (get(tp.body, 'data', 'attributes', 'token_prices') ??
        {}) as Record<string, unknown>;
    record(
        'CoinGecko',
        'onchain token_price (batch)',
        tp.status === 200 && Object.keys(prices).length === 3,
        tp.status === 200
            ? `${Object.keys(prices).length}/3 priced, JUP=$${str(prices[JUP])} (${tp.ms} ms)`
            : `HTTP ${tp.status}`,
    );

    const info = await request(
        `${base}/onchain/networks/solana/tokens/${BONK}/info`,
        h,
    );
    const attr = get(info.body, 'data', 'attributes');
    record(
        'CoinGecko',
        'token info (safety badge)',
        info.status === 200 && get(attr, 'gt_score') !== undefined,
        info.status === 200
            ? `BONK gt_score=${str(get(attr, 'gt_score'))}, mint=${str(get(attr, 'mint_authority'))}, freeze=${str(get(attr, 'freeze_authority'))}, honeypot=${str(get(attr, 'is_honeypot'))}, top10=${str(get(attr, 'holders', 'distribution_percentage', 'top_10'))}%`
            : `HTTP ${info.status}`,
    );

    // Sample mainnet wallet for the preview panel: BONK's largest holder, taken from CoinGecko itself.
    let wallet = process.env.PREVIEW_WALLET?.trim() ?? '';
    if (!wallet) {
        const th = await request(
            `${base}/onchain/networks/solana/tokens/${BONK}/top_holders`,
            h,
        );
        const holders = get(th.body, 'data', 'attributes', 'holders');
        wallet = Array.isArray(holders) ? str(get(holders[0], 'address')) : '';
        record(
            'CoinGecko',
            'top holders (sample wallet)',
            th.status === 200 && wallet.length > 30,
            th.status === 200
                ? `sample wallet ${wallet.slice(0, 4)}…${wallet.slice(-4)}`
                : `HTTP ${th.status}`,
        );
    }
    if (wallet.length > 30) {
        const wb = await request(
            `${base}/onchain/wallets/${wallet}/balances?networks=solana&per_page=100`,
            h,
        );
        const found = [
            get(wb.body, 'data', 'attributes', 'balances'),
            get(wb.body, 'data', 'balances'),
            get(wb.body, 'balances'),
        ].find(Array.isArray);
        const rows: unknown[] = Array.isArray(found)
            ? (found as unknown[])
            : [];
        const priced = rows.filter(
            (row) =>
                (get(row, 'attributes', 'price_usd') ??
                    get(row, 'price_usd')) != null,
        ).length;
        record(
            'CoinGecko',
            'wallet balances (scan + mainnet preview)',
            wb.status === 200 && rows.length > 0,
            wb.status === 200
                ? `${rows.length} tokens returned, ${priced} priced (${wb.ms} ms)`
                : `HTTP ${wb.status} ${short(wb.body)}`,
        );
    }
}

// ───────────────────────────── Helius RPC ─────────────────────────────
async function rpc(
    name: 'SOLANA_DEVNET_RPC_URL' | 'SOLANA_MAINNET_RPC_URL',
): Promise<void> {
    const url = env(name);
    const call = (method: string) =>
        request(
            url,
            { 'content-type': 'application/json' },
            {
                method: 'POST',
                body: JSON.stringify({ jsonrpc: '2.0', id: 1, method }),
            },
        );
    const [version, genesis] = await Promise.all([
        call('getVersion'),
        call('getGenesisHash'),
    ]);
    const cluster = CLUSTERS[str(get(genesis.body, 'result'))] ?? 'unknown';
    const expected = name.includes('DEVNET') ? 'devnet' : 'mainnet-beta';
    record(
        'Helius',
        name,
        version.status === 200 && cluster === expected,
        version.status === 200
            ? `host ${new URL(url).host}, cluster=${cluster}, solana-core ${str(get(version.body, 'result', 'solana-core'))} (${version.ms} ms)`
            : `HTTP ${version.status}`,
    );
}

// ───────────────────────────── Jupiter ─────────────────────────────
async function jupiter(): Promise<void> {
    const base = env('JUPITER_API_BASE_URL').replace(/\/$/, '');
    const h = { 'x-api-key': env('JUPITER_API_KEY') };
    const taker =
        process.env.JUP_TAKER?.trim() ||
        Keypair.generate().publicKey.toBase58(); // throwaway, nothing is signed
    const oneUsdc = '1000000';
    const solIn = '10000000'; // 0.01 SOL

    // A. V2 /build with ExactIn: raw instructions we can extend with the Solana Pay reference.
    const b = await request(
        `${base}/swap/v2/build?inputMint=${SOL}&outputMint=${USDC}&amount=${solIn}&taker=${taker}&slippageBps=50`,
        h,
    );
    const hasIx = get(b.body, 'swapInstruction') !== undefined;
    record(
        'Jupiter',
        'V2 /build ExactIn (SOL→USDC)',
        b.status === 200 && hasIx,
        b.status === 200
            ? `in=${str(get(b.body, 'inAmount'))} out=${str(get(b.body, 'outAmount'))}, raw instructions=${hasIx ? 'yes' : 'no'} (${b.ms} ms)`
            : `HTTP ${b.status} ${short(b.body)}`,
    );

    // B. Exact output: ask for exactly 1 USDC out and see which endpoint honours it.
    const probes: [string, string][] = [
        [
            'V2 /build swapMode=ExactOut',
            `${base}/swap/v2/build?inputMint=${SOL}&outputMint=${USDC}&amount=${oneUsdc}&swapMode=ExactOut&taker=${taker}&slippageBps=50`,
        ],
        [
            'V2 /order swapMode=ExactOut',
            `${base}/swap/v2/order?inputMint=${SOL}&outputMint=${USDC}&amount=${oneUsdc}&swapMode=ExactOut&taker=${taker}`,
        ],
        [
            'V1 /quote swapMode=ExactOut (deprecated)',
            `${base}/swap/v1/quote?inputMint=${SOL}&outputMint=${USDC}&amount=${oneUsdc}&swapMode=ExactOut&slippageBps=50`,
        ],
    ];
    for (const [label, url] of probes) {
        const r = await request(url, h);
        const exact =
            r.status === 200 &&
            get(r.body, 'swapMode') === 'ExactOut' &&
            str(get(r.body, 'outAmount')) === oneUsdc;
        record(
            'Jupiter',
            label,
            exact,
            r.status === 200
                ? `swapMode=${str(get(r.body, 'swapMode'))}, in=${str(get(r.body, 'inAmount'))}, out=${str(get(r.body, 'outAmount'))}: ${exact ? 'exact output honoured' : 'parameter ignored'} (${r.ms} ms)`
                : `HTTP ${r.status} ${short(r.body)}`,
        );
    }
}

// ───────────────────────────── run ─────────────────────────────
async function main(): Promise<void> {
    const sections: [Area, () => Promise<void>][] = [
        ['CoinGecko', coingecko],
        ['Helius', () => rpc('SOLANA_DEVNET_RPC_URL')],
        ['Helius', () => rpc('SOLANA_MAINNET_RPC_URL')],
        ['Jupiter', jupiter],
    ];
    for (const [area, run] of sections) {
        try {
            await run();
        } catch (error) {
            record(area, 'section', false, redact((error as Error).message));
        }
    }

    const passed = results.filter((r) => r.ok).length;
    console.log(
        `\n${passed}/${results.length} checks passed (the ExactOut probes are informational).`,
    );
    const exact = results
        .filter(
            (r) => r.area === 'Jupiter' && r.check.includes('ExactOut') && r.ok,
        )
        .map((r) => r.check);
    console.log(
        `Jupiter exact output: ${exact.length ? exact.join(' / ') : 'not available, use ExactIn + slippage buffer'}`,
    );

    // Fail only on things the product depends on; the ExactOut probes are a design question, not a health check.
    const blocking = results.filter(
        (r) => !r.ok && !r.check.includes('ExactOut'),
    );
    process.exitCode = blocking.length ? 1 : 0;
}

void main();
