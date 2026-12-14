"use client";

import { Logout03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import type { ReactElement } from "react";
import { ThemeChips } from "@/components/layout/theme-chips";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ACCOUNT_MENU_LABEL, accountButtonLabel, SIGN_OUT_LABEL } from "@/lib/dashboard/constants";
import type { AccountMenuItem, ThemeChipLabels } from "@/lib/types";
import { MENU_ITEM_ICON, MENU_ITEM_LABEL } from "@/lib/ui/menu";

type AccountMenuProps = {
    name: string;
    email?: string;
    image?: string;
    items?: AccountMenuItem[];
    onSignOut: () => void;
    side?: "below" | "above";
    align?: "start" | "end";
    labels?: ThemeChipLabels & { signOut?: string };
    trigger?: ReactElement;
};

const TRIGGER_CLASS =
    "relative grid size-8 shrink-0 cursor-pointer place-content-center overflow-hidden rounded-full bg-text text-label font-medium text-text-inverse outline-none transition-shadow duration-(--durations-fast) hover:shadow-[0_0_0_4px_var(--colors-account-halo)] focus-visible:shadow-[0_0_0_2px_var(--colors-background),0_0_0_4px_var(--colors-focus)] data-popup-open:shadow-[0_0_0_4px_var(--colors-account-halo)]";

export function AccountMenu({ name, email, image, items = [], onSignOut, side = "below", align = "end", labels = {}, trigger }: AccountMenuProps) {
    const initial = (name.trim()[0] ?? "?").toUpperCase();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger aria-label={accountButtonLabel(name)} className={trigger ? undefined : TRIGGER_CLASS} render={trigger}>
                {trigger ? undefined : image ? <Image src={image} alt="" fill unoptimized className="object-cover" /> : initial}
            </DropdownMenuTrigger>
            <DropdownMenuContent side={side === "above" ? "top" : "bottom"} align={align} aria-label={ACCOUNT_MENU_LABEL} className="w-72">
                <div className="p-2">
                    <p className="truncate text-label text-text">{name}</p>
                    {email && email !== name ? <p className="truncate text-sm text-text-secondary">{email}</p> : null}
                </div>
                <DropdownMenuSeparator />
                <ThemeChips labels={labels} />
                {items.map((item) => (
                    <DropdownMenuItem
                        key={item.label}
                        onClick={item.onSelect}
                        render={item.href ? <a href={item.href} {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})} /> : undefined}
                    >
                        <span className={MENU_ITEM_LABEL}>{item.label}</span>
                        {item.icon ? <span className={MENU_ITEM_ICON}>{item.icon}</span> : null}
                    </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onSignOut}>
                    <span className={MENU_ITEM_LABEL}>{labels.signOut ?? SIGN_OUT_LABEL}</span>
                    <span className={MENU_ITEM_ICON}>
                        <HugeiconsIcon icon={Logout03Icon} strokeWidth={1.8} />
                    </span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
