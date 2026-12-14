import type { Coins01Icon } from "@hugeicons/core-free-icons";
import type { InvoiceResponseDto } from "@/lib/contract/schemas";

export type CheckoutIcon = typeof Coins01Icon;

export type BillBoxTone = "due" | "paid" | "attention" | "alert";

export type CheckoutBill = Pick<
    InvoiceResponseDto,
    "destination" | "fiatCurrency" | "fiatMinor" | "network" | "note" | "reference" | "status" | "usdcTargetMinor"
>;

export type PriceLine = {
    id: string;
    label: string;
    value: string;
    emphasize?: boolean;
};

export type PriceHoldQuote = {
    sponsored: boolean;
    reimbursementUsdcMinor: string | null;
    rentLamports: string | null;
};
