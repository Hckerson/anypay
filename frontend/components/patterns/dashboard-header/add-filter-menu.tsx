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
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu-checkbox-item";
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu-separator";
import { isSameFilter } from "@/lib/analytics/date-range";
import type { Filter, FilterField } from "@/lib/types/dashboard-header";

export interface AddFilterMenuProps {
    children: ReactNode;
    className?: string;
    fields: FilterField[];
    onFilterChange: (filter: Filter, active: boolean) => void;
    value: Filter[];
}

export function AddFilterMenu({
    children,
    className,
    fields,
    onFilterChange,
    value,
}: AddFilterMenuProps) {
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
                {fields.map(({ field, values }, index) => (
                    <DropdownMenuGroup key={field}>
                        {index > 0 && <DropdownMenuSeparator />}
                        <DropdownMenuLabel>{field}</DropdownMenuLabel>
                        {values.map((option) => (
                            <DropdownMenuCheckboxItem
                                key={option}
                                checked={value.some((item) =>
                                    isSameFilter(item, {
                                        field,
                                        value: option,
                                    }),
                                )}
                                onCheckedChange={(checked) =>
                                    onFilterChange(
                                        { field, value: option },
                                        checked,
                                    )
                                }
                            >
                                {option}
                            </DropdownMenuCheckboxItem>
                        ))}
                    </DropdownMenuGroup>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
