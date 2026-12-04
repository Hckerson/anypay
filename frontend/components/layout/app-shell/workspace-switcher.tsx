"use client";

import { AppBrand } from "@/components/layout/app-shell/app-brand";
import { BrandMark } from "@/components/layout/app-shell/brand-mark";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu-separator";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import type { Workspace } from "@/lib/types/app-shell";
import { IconCheck, IconPlus, IconSelector } from "@tabler/icons-react";

export interface WorkspaceSwitcherProps {
    href?: string;
    onCreate?: () => void;
    onValueChange: (id: string) => void;
    value: string;
    workspaces: Workspace[];
}

export function WorkspaceSwitcher({
    href,
    onCreate,
    onValueChange,
    value,
    workspaces,
}: WorkspaceSwitcherProps) {
    const { isMobile } = useSidebar();
    const current =
        workspaces.find((workspace) => workspace.id === value) ?? workspaces[0];
    if (!current) return null;
    if (href && workspaces.length === 1 && !onCreate)
        return (
            <AppBrand
                description={current.plan}
                href={href}
                logo={current.logo}
                name={current.name}
            />
        );

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <SidebarMenuButton
                                size="lg"
                                className="aria-expanded:bg-muted"
                            />
                        }
                    >
                        <BrandMark>{current.logo}</BrandMark>
                        <span className="grid flex-1 text-left text-sm leading-tight">
                            <span className="truncate font-medium">
                                {current.name}
                            </span>
                            {current.plan && (
                                <span className="truncate text-xs">
                                    {current.plan}
                                </span>
                            )}
                        </span>
                        <IconSelector className="ml-auto" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="min-w-56"
                        align="start"
                        side={isMobile ? "bottom" : "right"}
                    >
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
                            {workspaces.map((workspace) => (
                                <DropdownMenuItem
                                    key={workspace.id}
                                    onClick={() => onValueChange(workspace.id)}
                                >
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md border [&_svg]:size-3.5">
                                        {workspace.logo}
                                    </span>
                                    {workspace.name}
                                    {workspace.id === current.id && (
                                        <>
                                            <span className="sr-only">
                                                (current)
                                            </span>
                                            <IconCheck className="ml-auto" />
                                        </>
                                    )}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                        {onCreate && (
                            <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={onCreate}>
                                    <IconPlus />
                                    New workspace
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
