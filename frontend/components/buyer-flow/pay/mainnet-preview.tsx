"use client";

import { IconEye, IconSearch } from "@tabler/icons-react";
import { useState } from "react";
import Attribution from "@/components/buyer-flow/common/attribution";
import Badge from "@/components/buyer-flow/ui/badge";
import Button from "@/components/buyer-flow/ui/button";
import Card from "@/components/buyer-flow/ui/card";
import Input from "@/components/buyer-flow/ui/input";
import { SAMPLE_WALLET } from "@/lib/buyer-flow/constants";
import { useWalletPreview } from "@/lib/buyer-flow/hooks/use-payment";
import { shortenAddress } from "@/lib/buyer-flow/solana/wallet";

export default function MainnetPreview() {
  const [address, setAddress] = useState("");
  const preview = useWalletPreview();
  return (
    <Card className="preview-card" eyebrow="Mainnet wallet preview" title="See what could cover this bill" action={<Badge tone="neutral"><IconEye size={12} /> Read-only</Badge>}>
      <p className="card-intro">Preview priced, badged tokens in any mainnet wallet. Nothing is connected or signed.</p>
      <div className="preview-form">
        <Input label="Mainnet wallet address" name="preview-address" value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Paste an address" />
        <div className="button-row"><Button type="button" variant="secondary" loading={preview.isPending} onClick={() => preview.mutate(address || SAMPLE_WALLET)} icon={<IconSearch size={15} />}>Preview wallet</Button><Button type="button" variant="ghost" onClick={() => setAddress(SAMPLE_WALLET)}>Use sample</Button></div>
      </div>
      {preview.data && <div className="preview-results">
        <div className="result-heading"><span>Simulated results for {shortenAddress(preview.data.address, 5)}</span><Attribution source="geckoterminal" simulated /></div>
        {preview.data.tokens.map((token) => <div className="preview-token" key={token.mint}><span className={`token-logo token-logo--${token.symbol.toLowerCase()}`}>{token.symbol[0]}</span><div><strong>{token.symbol}</strong><small>{token.displayBalance} available</small></div><Badge tone={token.safety === "safe" ? "success" : token.safety === "premium" ? "warning" : "danger"}>{token.safetyLabel}</Badge></div>)}
      </div>}
    </Card>
  );
}
