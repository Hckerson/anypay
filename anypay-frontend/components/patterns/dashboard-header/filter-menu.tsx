"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu-radio";
import { ALL_OPTIONS } from "@/lib/analytics/date-range";

export interface FilterMenuProps {
    allLabel: string;
    children: ReactNode;
    className?: string;
    label: string;
    onValueChange: (value: string | null) => void;
    options: string[];
    value: string | null;
}

export function FilterMenu({
    allLabel,
    children,
    className,
    label,
    onValueChange,
    options,
    value,
}: FilterMenuProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button variant="ghost" size="sm" className={className} />
                }
            >
                {children}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-auto min-w-48">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{label}</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                        value={value ?? ALL_OPTIONS}
                        onValueChange={(next) =>
                            onValueChange(
                                next === ALL_OPTIONS ? null : String(next),
                            )
                        }
                    >
                        <DropdownMenuRadioItem value={ALL_OPTIONS} closeOnClick>
                            {allLabel}
                        </DropdownMenuRadioItem>
                        {options.map((option) => (
                            <DropdownMenuRadioItem
                                key={option}
                                value={option}
                                closeOnClick
                            >
                                {option}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
