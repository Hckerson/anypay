import { IconExternalLink, IconRefresh } from "@tabler/icons-react";
import Button from "@/components/buyer-flow/ui/button";
import Card from "@/components/buyer-flow/ui/card";
import { faucetUrl } from "@/lib/buyer-flow/pay/urls";

export default function DevnetFunding({ onRescan, scanning }: { onRescan: () => void; scanning: boolean }) {
  return (
    <Card className="funding-card" eyebrow="Need test funds?" title="Fund your devnet wallet">
      <p className="card-intro">Devnet tokens have no real-world value. Use official faucets, then scan your wallet again.</p>
      <ol className="funding-steps"><li><span>1</span><div><strong>Get devnet SOL</strong><a href={faucetUrl()} target="_blank" rel="noreferrer">Open Solana faucet <IconExternalLink size={13} /></a></div></li><li><span>2</span><div><strong>Return when funded</strong><p>Balances can take a few seconds to appear.</p></div></li></ol>
      <Button variant="secondary" onClick={onRescan} loading={scanning} icon={<IconRefresh size={15} />}>Re-scan balances</Button>
    </Card>
  );
}
