import Image from "next/image";

type SupportedWallet = "Phantom" | "Solflare";

export default function WalletChoice({ name, icon, onChoose }: { name: SupportedWallet; icon: string; onChoose: () => void }) {
  return (
    <button className="wallet-choice" type="button" onClick={onChoose} aria-label={`Connect ${name}`}>
      <Image className="wallet-icon" src={icon} width={30} height={30} unoptimized alt="" />
      <strong>{name}</strong>
    </button>
  );
}
