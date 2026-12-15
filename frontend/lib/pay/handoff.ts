import { NETWORK_LABELS, SITE_URL, payRoute } from "@/lib/constants";
import type { InvoiceResponseDto } from "@/lib/contract/schemas";
import { formatFiat, formatUsdcAmount } from "@/lib/money";
import { PAY_COPY } from "@/lib/pay/pay-copy";
import { PREFERRED_WALLETS, WALLET_COPY, WALLET_LINKS } from "@/lib/wallet/constants";
import type { HandoffSession, StoreLink } from "@/lib/types";

export const HANDOFF_STORES: StoreLink[] = PREFERRED_WALLETS.map((name) => ({
    label: WALLET_COPY.get(name),
    href: WALLET_LINKS[name].download,
}));

export const checkoutUrl = (id: string) => new URL(payRoute(id), SITE_URL).toString();

export const handoffSessionOf = (invoice: Pick<InvoiceResponseDto, "fiatMinor" | "fiatCurrency" | "reference" | "network" | "usdcTargetMinor">): HandoffSession => ({
    title: `${formatFiat(invoice.fiatMinor, invoice.fiatCurrency)} · ${invoice.reference}`,
    detail: `${NETWORK_LABELS[invoice.network]} · ${PAY_COPY.merchantGets.toLowerCase()} ${formatUsdcAmount(invoice.usdcTargetMinor)}`,
});
