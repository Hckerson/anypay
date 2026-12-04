"use client";

import { Link } from "@/components/patterns/link";
import { ActionsMenuItemContent } from "@/components/patterns/page-header/actions-menu-item-content";
import { renderTag } from "@/components/patterns/tag";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu-separator";
import type { ActionsMenuItem } from "@/lib/types/page-header";
import { IconChevronDown, IconDots } from "@tabler/icons-react";
import { Fragment, type ReactNode } from "react";

export interface ActionsMenuProps {
    children?: ReactNode;
    className?: string;
    count?: ReactNode;
    disabled?: boolean;
    icon?: ReactNode;
    id?: string;
    items: ActionsMenuItem[];
    label?: string;
    size?: "icon" | "icon-sm" | "icon-xs";
    triggerClassName?: string;
    variant?: "default" | "ghost" | "outline" | "secondary";
}

export function ActionsMenu({
    children,
    className,
    count,
    disabled = false,
    icon,
    id,
    items,
    label = "More actions",
    size = "icon",
    triggerClassName,
    variant = "outline",
}: ActionsMenuProps) {
    const firstDestructive = items.findIndex(
        (item) => item.variant === "destructive",
    );
    const text = (
        <>
            {children}
            {count !== undefined && <> {renderTag(count)}</>}
            <IconChevronDown className="-ms-0.5 transition-transform duration-(--durations-normal) ease-(--timing-functions-out) in-aria-expanded:rotate-180 motion-reduce:transition-none" />
        </>
    );
    return (
        <DropdownMenu>
            {children && triggerClassName ? (
                <DropdownMenuTrigger
                    id={id}
                    disabled={disabled}
                    className={triggerClassName}
                >
                    {text}
                </DropdownMenuTrigger>
            ) : children ? (
                <DropdownMenuTrigger
                    id={id}
                    disabled={disabled}
                    render={
                        <Button
                            variant="ghost"
                            size="sm"
                            className={className}
                        />
                    }
                >
                    {text}
                </DropdownMenuTrigger>
            ) : (
                <DropdownMenuTrigger
                    id={id}
                    disabled={disabled}
                    render={
                        <Button
                            variant={variant}
                            size={size}
                            aria-label={label}
                            className={className}
                        />
                    }
                >
                    {icon ?? <IconDots />}
                </DropdownMenuTrigger>
            )}
            <DropdownMenuContent align="end" className="w-auto min-w-44">
                {items.map((item, index) => (
                    <Fragment key={item.label}>
                        {index === firstDestructive && index > 0 && (
                            <DropdownMenuSeparator />
                        )}
                        {item.href ? (
                            <DropdownMenuItem
                                variant={item.variant}
                                render={<Link href={item.href} />}
                                onClick={item.onSelect}
                            >
                                <ActionsMenuItemContent item={item} />
                            </DropdownMenuItem>
                        ) : (
                            <DropdownMenuItem
                                variant={item.variant}
                                onClick={item.onSelect}
                            >
                                <ActionsMenuItemContent item={item} />
                            </DropdownMenuItem>
                        )}
                    </Fragment>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
