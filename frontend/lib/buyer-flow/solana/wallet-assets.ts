import { Connection, PublicKey } from "@solana/web3.js";
import { formatInteger } from "@/lib/buyer-flow/money";
import { shortenAddress } from "@/lib/buyer-flow/solana/wallet";
import type { IntegerString } from "@/lib/buyer-flow/types/contracts";

const TOKEN_PROGRAM_IDS = [
  new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
  new PublicKey("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"),
];

export interface WalletAsset {
  mint: string;
  symbol: string;
  decimals: number;
  balanceBaseUnits: IntegerString;
  displayBalance: string;
}

interface ParsedTokenInfo {
  mint: string;
  tokenAmount: {
    amount: string;
    decimals: number;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseTokenInfo(value: unknown): ParsedTokenInfo {
  if (!isRecord(value) || typeof value.mint !== "string" || !isRecord(value.tokenAmount)) {
    throw new Error("The RPC returned malformed token account data.");
  }

  const { amount, decimals } = value.tokenAmount;
  if (typeof amount !== "string" || !/^\d+$/.test(amount)) {
    throw new Error(`The RPC returned a malformed token balance for ${value.mint}.`);
  }
  if (typeof decimals !== "number" || !Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
    throw new Error(`The RPC returned invalid decimal precision for ${value.mint}.`);
  }

  new PublicKey(value.mint);
  return { mint: value.mint, tokenAmount: { amount, decimals } };
}

export function buildWalletAssets(
  lamports: number,
  tokenBalances: ParsedTokenInfo[],
): WalletAsset[] {
  if (!Number.isSafeInteger(lamports) || lamports < 0) {
    throw new Error("The RPC returned an invalid native SOL balance.");
  }

  const balances = new Map<string, { amount: bigint; decimals: number }>();

  for (const info of tokenBalances) {
    parseTokenInfo(info);
    const amount = BigInt(info.tokenAmount.amount);
    if (amount === BigInt("0")) continue;
    const current = balances.get(info.mint);

    if (current && current.decimals !== info.tokenAmount.decimals) {
      throw new Error(`Token accounts for ${info.mint} reported inconsistent decimals.`);
    }

    balances.set(info.mint, {
      amount: (current?.amount ?? BigInt("0")) + amount,
      decimals: info.tokenAmount.decimals,
    });
  }

  const assets: WalletAsset[] = [
    {
      mint: "native-sol",
      symbol: "SOL",
      decimals: 9,
      balanceBaseUnits: `${lamports}` as IntegerString,
      displayBalance: formatInteger(BigInt(lamports), 9),
    },
  ];

  for (const [mint, balance] of balances) {
    assets.push({
      mint,
      symbol: mint === "So11111111111111111111111111111111111111112" ? "wSOL" : shortenAddress(mint, 4),
      decimals: balance.decimals,
      balanceBaseUnits: `${balance.amount}` as IntegerString,
      displayBalance: formatInteger(balance.amount, balance.decimals),
    });
  }

  return assets;
}

export async function getWalletAssets(connection: Connection, owner: PublicKey): Promise<WalletAsset[]> {
  const [lamports, ...tokenAccounts] = await Promise.all([
    connection.getBalance(owner, "confirmed"),
    ...TOKEN_PROGRAM_IDS.map((programId) =>
      connection.getParsedTokenAccountsByOwner(owner, { programId }, "confirmed"),
    ),
  ]);
  const tokenBalances: ParsedTokenInfo[] = [];

  for (const response of tokenAccounts) {
    for (const account of response.value) {
      tokenBalances.push(parseTokenInfo(account.account.data.parsed.info));
    }
  }

  return buildWalletAssets(lamports, tokenBalances);
}
