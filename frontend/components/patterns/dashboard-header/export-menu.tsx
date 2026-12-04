"use client";

import { IconChevronDown, IconDownload } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ExportFormat } from "@/lib/types/dashboard-header";

export interface ExportMenuProps {
    className?: string;
    disabled?: boolean;
    formats?: ExportFormat[];
    onExport: (format: string) => void;
}

const DEFAULT_EXPORT_FORMATS: ExportFormat[] = [
    { label: "Export as CSV", value: "csv" },
    { label: "Export as PNG", value: "png" },
];

export function ExportMenu({
    className,
    disabled = false,
    formats = DEFAULT_EXPORT_FORMATS,
    onExport,
}: ExportMenuProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                disabled={disabled}
                render={<Button variant="outline" className={className} />}
            >
                <IconDownload className="text-muted-foreground" />
                Export
                <IconChevronDown className="text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-auto min-w-40">
                {formats.map((format) => (
                    <DropdownMenuItem
                        key={format.value}
                        onClick={() => onExport(format.value)}
                    >
                        {format.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
