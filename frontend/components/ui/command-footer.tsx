"use client";

import type { ComponentProps, ReactNode } from "react";
import { CommandKeys } from "@/components/ui/command-keys";
import { commandSlot } from "@/lib/ui/command";
import { useCommand } from "@/lib/ui/command-context";

type CommandFooterProps = Omit<ComponentProps<"div">, "className"> & {
    lead?: ReactNode;
    className?: string;
};

export function CommandFooter({ lead, className, children, ...props }: CommandFooterProps) {
    const { variant } = useCommand("CommandFooter");
    return (
        <div data-slot="command-footer" className={commandSlot(variant, "footer", className)} {...props}>
            <span className={commandSlot(variant, "footerLead")}>{lead}</span>
            {children ? <span className={commandSlot(variant, "footerBar")}>{children}</span> : null}
        </div>
    );
}

type CommandFooterActionProps = Omit<ComponentProps<"button">, "className"> & {
    keys?: readonly string[];
    className?: string;
};

export function CommandFooterAction({ keys, className, children, type = "button", ...props }: CommandFooterActionProps) {
    const { variant } = useCommand("CommandFooterAction");
    return (
        <button type={type} data-slot="command-footer-action" className={commandSlot(variant, "footerAction", className)} {...props}>
            {children}
            {keys ? <CommandKeys keys={keys} /> : null}
        </button>
    );
}

type CommandFooterButtonProps = Omit<ComponentProps<"button">, "className"> & {
    "aria-label": string;
    className?: string;
};

export function CommandFooterButton({ className, type = "button", ...props }: CommandFooterButtonProps) {
    const { variant } = useCommand("CommandFooterButton");
    return (
        <button type={type} data-slot="command-footer-button" className={commandSlot(variant, "footerButton", className)} {...props} />
    );
}

export function CommandFooterDivider() {
    const { variant } = useCommand("CommandFooterDivider");
    return <span aria-hidden="true" data-slot="command-footer-divider" className={commandSlot(variant, "footerDivider")} />;
}
