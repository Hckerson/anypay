import { formatMoney, formatUsdc } from "@/lib/buyer-flow/money";
import type { Receipt } from "@/lib/buyer-flow/types/contracts";

export default function Reconciliation({ receipt }: { receipt: Receipt }) {
  const variance = BigInt(receipt.varianceMinor);
  return (
    <div className="reconciliation">
      <div><span>Fiat invoiced</span><strong>{formatMoney(receipt.fiatMinor, receipt.currency)}</strong></div>
      <div><span>FX used</span><strong>{receipt.fxLabel}</strong></div>
      <div><span>USDC target</span><strong>{formatUsdc(receipt.usdcTargetMinor)}</strong></div>
      <div><span>USDC received</span><strong>{formatUsdc(receipt.usdcReceivedMinor)}</strong></div>
      <div><span>{variance > BigInt("0") ? "Overpaid" : variance < BigInt("0") ? "Shortfall" : "Difference"}</span><strong>{formatUsdc(receipt.varianceMinor)}</strong></div>
      <div><span>Token paid</span><strong>{receipt.tokenPaidDisplay}</strong></div>
    </div>
  );
}
