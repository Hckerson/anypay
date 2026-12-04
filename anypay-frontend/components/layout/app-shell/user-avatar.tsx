import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { AppUser } from "@/lib/types/app-shell";
import { initials } from "@/lib/utils/initials";

export function UserAvatar({
    className,
    user,
}: {
    className?: string;
    user: AppUser;
}) {
    return (
        <Avatar className={className}>
            {user.avatar && <AvatarImage src={user.avatar} alt="" />}
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
    );
}
