import Image from "next/image";
import { WALLET_LOGO, WALLET_LOGO_SIZE } from "@/lib/ui/wallet-connect";
import { cn } from "@/lib/utils/cn";

type WalletLogoProps = { icon: string; size?: number; className?: string };

export function WalletLogo({ icon, size = WALLET_LOGO_SIZE, className }: WalletLogoProps) {
    return <Image src={icon} alt="" width={size} height={size} unoptimized className={cn(WALLET_LOGO, className)} />;
}
