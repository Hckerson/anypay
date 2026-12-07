import { CURRENCY_DECIMALS } from "@/lib/buyer-flow/constants";
import { parseDecimalToInteger } from "@/lib/buyer-flow/money";
import { isLikelySolanaAddress } from "@/lib/buyer-flow/solana/wallet";
import type { Currency } from "@/lib/buyer-flow/types/contracts";

export interface InvoiceErrors {
  amount?: string;
  destination?: string;
  note?: string;
}

export function validateInvoice(amount: string, currency: Currency, destination: string, note: string): InvoiceErrors {
  const errors: InvoiceErrors = {};
  const parsed = parseDecimalToInteger(amount, CURRENCY_DECIMALS[currency]);
  if (!parsed || BigInt(parsed) <= BigInt("0")) errors.amount = "Enter an amount greater than zero.";
  if (!isLikelySolanaAddress(destination)) errors.destination = "Enter a valid Solana wallet address.";
  if (note.length > 120) errors.note = "Keep the note to 120 characters or fewer.";
  return errors;
}
