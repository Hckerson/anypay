import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { ConsoleUser } from "@/lib/types/users";
import { DEVL_AVATAR_SIZE } from "@/lib/ui/admin-users";
import { identityTile } from "@/lib/ui/identity";
import { userInitials } from "@/lib/users/format";
import { cn } from "@/lib/utils/cn";

type UserAvatarProps = { user: Pick<ConsoleUser, "fullName" | "email" | "status">; size?: keyof typeof DEVL_AVATAR_SIZE };

export function UserAvatar({ user, size = 8 }: UserAvatarProps) {
    return (
        <Avatar className={cn(DEVL_AVATAR_SIZE[size], user.status === "SUSPENDED" && "grayscale")}>
            <AvatarFallback className={cn("font-semibold", identityTile(user.email))}>{userInitials(user)}</AvatarFallback>
        </Avatar>
    );
}
