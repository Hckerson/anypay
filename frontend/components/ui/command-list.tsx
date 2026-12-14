"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import type { ComponentProps } from "react";
import { commandSlot } from "@/lib/ui/command";
import { useCommand } from "@/lib/ui/command-context";

function CommandListPreview() {
    const { variant, setPane } = useCommand("CommandList");
    return <aside ref={setPane} aria-live="polite" data-slot="command-preview" className={commandSlot(variant, "pane")} />;
}

export function CommandList({ className, children, ...props }: Omit<ComponentProps<"div">, "className"> & { className?: string }) {
    const { variant } = useCommand("CommandList");
    const list = (
        <Autocomplete.List data-slot="command-list" className={commandSlot(variant, "list", className)} {...props}>
            {children}
        </Autocomplete.List>
    );
    if (variant !== "split") return list;
    return (
        <div className={commandSlot(variant, "body")}>
            {list}
            <CommandListPreview />
        </div>
    );
}
