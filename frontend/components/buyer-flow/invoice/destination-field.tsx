import { IconWallet } from "@tabler/icons-react";
import Button from "@/components/buyer-flow/ui/button";
import Input from "@/components/buyer-flow/ui/input";

export default function DestinationField({ value, error, connectedAddress, onChange, onUseConnected }: {
  value: string;
  error?: string;
  connectedAddress: string | null;
  onChange: (value: string) => void;
  onUseConnected: () => void;
}) {
  return (
    <div>
      <Input label="Destination Solana wallet" name="destination" value={value} error={error} placeholder="Paste a Solana address" spellCheck={false} onChange={(event) => onChange(event.target.value)} />
      <Button type="button" variant="ghost" size="sm" icon={<IconWallet size={15} />} onClick={onUseConnected} disabled={!connectedAddress}>
        {connectedAddress ? "Use connected wallet" : "Connect a wallet to use it"}
      </Button>
    </div>
  );
}
