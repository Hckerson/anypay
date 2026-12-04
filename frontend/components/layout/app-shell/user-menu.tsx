"use client";

import { UserAvatar } from "@/components/layout/app-shell/user-avatar";
import { UserMenuItems } from "@/components/layout/app-shell/user-menu-items";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AppUser, ThemeChoice, UserMenuLink } from "@/lib/types/app-shell";
import { initials } from "@/lib/utils/initials";

export interface UserMenuProps {
    links: UserMenuLink[];
    onSignOut: () => void;
    theme?: ThemeChoice;
    user: AppUser;
}

export function UserMenu(props: UserMenuProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-full"
                        aria-label={`${initials(props.user.name)}, account: ${props.user.name}`}
                    />
                }
            >
                <UserAvatar user={props.user} />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-56" align="end">
                <UserMenuItems {...props} />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
