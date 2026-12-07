import NetworkDisclosure from "@/components/buyer-flow/common/network-disclosure";
import Card from "@/components/buyer-flow/ui/card";
import { formatMoney, formatUsdc } from "@/lib/buyer-flow/money";
import { shortenAddress } from "@/lib/buyer-flow/solana/wallet";
import type { Invoice } from "@/lib/buyer-flow/types/contracts";

export default function BillSummary({ invoice }: { invoice: Invoice }) {
  return (
    <Card className="bill-card">
      <div className="bill-card__top"><div><p className="eyebrow">Amount due</p><h1>{formatMoney(invoice.amountMinor, invoice.currency)}</h1></div><NetworkDisclosure network={invoice.network} /></div>
      {invoice.note && <p className="bill-note">“{invoice.note}”</p>}
      <div className="summary-grid">
        <div><span>Merchant receives</span><strong>{formatUsdc(invoice.usdcTargetMinor)}</strong></div>
        <div><span>Recipient</span><strong className="mono">{shortenAddress(invoice.destination, 5)}</strong></div>
        <div><span>Invoice</span><strong>{invoice.id}</strong></div>
      </div>
    </Card>
  );
}
