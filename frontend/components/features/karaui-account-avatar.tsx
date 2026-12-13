import type { WalletAccount } from "@/lib/types/preview";
import { identityTile } from "@/lib/ui/identity";
import { KW_AVATAR } from "@/lib/ui/karaui-wallet";
import { cn } from "@/lib/utils/cn";

type KarauiAccountAvatarProps = { account: WalletAccount; className?: string };

export function KarauiAccountAvatar({ account, className }: KarauiAccountAvatarProps) {
    const seed = account.address || account.id;
    return (
        <span aria-hidden className={cn(KW_AVATAR, identityTile(seed), className)}>
            {account.address ? account.address.slice(0, 2).toUpperCase() : "?"}
        </span>
    );
}
