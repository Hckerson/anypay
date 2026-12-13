"use client";

import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { KIT_PALETTE } from "@/lib/data/kit";
import { KIT_SPECIMENS } from "@/lib/kit/constants";

export function KitPalette() {
    return (
        <CommandDialog trigger={<Button variant="outline">{KIT_PALETTE.open}</Button>} label={KIT_SPECIMENS.palette.name}>
            <Command variant="compact">
                <CommandInput />
                <CommandList>
                    <CommandEmpty />
                    <CommandGroup heading={KIT_SPECIMENS.palette.name}>
                        {KIT_PALETTE.items.map((item) => (
                            <CommandItem key={item.value} value={item.value}>{item.label}</CommandItem>
                        ))}
                    </CommandGroup>
                </CommandList>
            </Command>
        </CommandDialog>
    );
}
