import { IconFlask, IconRadio } from "@tabler/icons-react";
import Badge from "@/components/buyer-flow/ui/badge";
import type { Network } from "@/lib/buyer-flow/types/contracts";

export default function NetworkDisclosure({ network }: { network: Network }) {
  return network === "devnet" ? (
    <Badge tone="info"><IconFlask size={12} /> Test mode - no real money moves</Badge>
  ) : (
    <Badge tone="warning"><IconRadio size={12} /> Mainnet selected - preview only</Badge>
  );
}
