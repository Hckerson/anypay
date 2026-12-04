"use client";

import type { UserMenuProps } from "@/components/layout/app-shell/user-menu";
import {
    pickedTheme,
    themeIndex,
    themes,
} from "@/components/layout/app-shell/theme-options";
import { ThemeSwitch } from "@/components/layout/app-shell/theme-switch";
import { UserAvatar } from "@/components/layout/app-shell/user-avatar";
import { UserSummary } from "@/components/layout/app-shell/user-summary";
import { Link } from "@/components/patterns/link";
import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu-separator";
import { IconLogout, IconSunMoon } from "@tabler/icons-react";

export function UserMenuItems({
    links,
    onNavigate,
    onSignOut,
    theme,
    user,
}: UserMenuProps & { onNavigate?: () => void }) {
    return (
        <>
            <DropdownMenuGroup>
                <DropdownMenuLabel className="flex items-center gap-2 font-normal">
                    <UserAvatar user={user} />
                    <UserSummary user={user} />
                </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {links.length > 0 && (
                <>
                    <DropdownMenuGroup>
                        {links.map((link) => (
                            <DropdownMenuItem
                                key={link.href}
                                render={
                                    <Link
                                        href={link.href}
                                        onClick={onNavigate}
                                    />
                                }
                            >
                                {link.icon}
                                {link.label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                </>
            )}
            {theme && (
                <>
                    <DropdownMenuGroup>
                        <DropdownMenuItem
                            closeOnClick={false}
                            onClick={(event) =>
                                theme.onValueChange(
                                    pickedTheme(event.target, theme.value),
                                )
                            }
                        >
                            <IconSunMoon />
                            Theme
                            <span className="sr-only">
                                : {themes[themeIndex(theme.value)].label}
                            </span>
                            <ThemeSwitch value={theme.value} />
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                </>
            )}
            <DropdownMenuItem onClick={onSignOut}>
                <IconLogout />
                Sign out
            </DropdownMenuItem>
        </>
    );
}
