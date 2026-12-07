import { IconFingerprint } from "@tabler/icons-react";
import CopyButton from "@/components/buyer-flow/common/copy-button";
import { shortenAddress } from "@/lib/buyer-flow/solana/wallet";
import type { Receipt } from "@/lib/buyer-flow/types/contracts";

export default function OnChainProof({ receipt }: { receipt: Receipt }) {
  return (
    <section className="proof-box">
      <div className="proof-heading"><span><IconFingerprint size={17} /></span><div><p className="eyebrow">Demo-only record</p><h2>Simulated payment reference</h2></div></div>
      <div className="proof-row"><span>Demo reference</span>{receipt.signature ? <><code>{shortenAddress(receipt.signature, 10)}</code><CopyButton value={receipt.signature} compact /></> : <strong>Pending preview</strong>}</div>
      <div className="proof-row"><span>Reference</span><code>{receipt.reference}</code><CopyButton value={receipt.reference} compact /></div>
      <p className="proof-disclaimer">Demo reference only · not verifiable on-chain.</p>
    </section>
  );
}
