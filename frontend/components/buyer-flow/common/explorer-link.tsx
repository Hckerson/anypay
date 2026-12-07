import { IconExternalLink } from "@tabler/icons-react";
import { solscanTransactionUrl } from "@/lib/buyer-flow/pay/urls";
import type { Network } from "@/lib/buyer-flow/types/contracts";

export default function ExplorerLink({ signature, network }: { signature: string; network: Network }) {
  return <a className="inline-link" href={solscanTransactionUrl(signature, network)} target="_blank" rel="noreferrer">{network === "devnet" ? "Open test reference on Solscan" : "View on Solscan"} <IconExternalLink size={14} /></a>;
}
