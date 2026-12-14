import type { useInvoiceRate } from "@/lib/hooks/use-invoice-rate";
import type { FiatCurrency } from "@/lib/money";

export type AmountForm = {
    values: { fiatCurrency: FiatCurrency; fiatMinor: string };
    errors: { fiatMinor?: string };
    rate: ReturnType<typeof useInvoiceRate>;
    fiatMinor: string | null;
    set: {
        (field: "fiatCurrency", value: FiatCurrency): void;
        (field: "fiatMinor", value: string): void;
    };
    check: (field: "fiatMinor") => void;
};
