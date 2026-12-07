import { IconRefresh } from "@tabler/icons-react";
import Attribution from "@/components/buyer-flow/common/attribution";
import QuoteCountdown from "@/components/buyer-flow/pay/quote-countdown";
import Button from "@/components/buyer-flow/ui/button";
import Card from "@/components/buyer-flow/ui/card";
import { basisPointsLabel, formatInteger, formatUsdc } from "@/lib/buyer-flow/money";
import type { LockedQuote } from "@/lib/buyer-flow/types/contracts";

export default function LockedQuoteCard({ quote, refreshing, onRefresh }: { quote: LockedQuote; refreshing: boolean; onRefresh: () => void }) {
  return (
    <Card className="quote-card">
      <div className="quote-card__top">
        <div><p className="eyebrow">Locked test quote</p><h2>{quote.inputDisplay} {quote.tokenSymbol}</h2><span>Exact simulated amount</span>{quote.refreshDeltaBps && BigInt(quote.refreshDeltaBps) > BigInt("0") && <small className="quote-delta">Changed +{formatInteger(quote.refreshDeltaBps, 2)}% on refresh</small>}</div>
        <QuoteCountdown expiresAt={quote.expiresAt} />
      </div>
      <div className="quote-breakdown"><div><span>Merchant receives</span><strong>{formatUsdc(quote.usdcOutputMinor)}</strong></div><div><span>Pricing</span><strong>{basisPointsLabel(quote.premiumBps)}</strong></div></div>
      <div className="quote-footer"><Attribution source="geckoterminal" simulated /><Button variant="ghost" size="sm" loading={refreshing} onClick={onRefresh} icon={<IconRefresh size={14} />}>Refresh quote</Button></div>
    </Card>
  );
}
