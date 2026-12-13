"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Children, type ComponentProps, isValidElement, type ReactElement, type ReactNode } from "react";
import { commandSlot } from "@/lib/ui/command";
import { useCommand } from "@/lib/ui/command-context";
import { type CommandMatchable, isShown } from "@/lib/ui/command-match";

type CommandGroupProps = Omit<ComponentProps<"div">, "title" | "className"> & {
    heading?: ReactNode;
    className?: string;
};

export function CommandGroup({ heading, className, children, ...props }: CommandGroupProps) {
    const command = useCommand("CommandGroup");
    const { variant, columns } = command;

    let content: ReactNode = children;
    if (variant === "grid") {
        const items = Children.toArray(children).filter(
            (child): child is ReactElement<CommandMatchable> =>
                isValidElement<CommandMatchable>(child) && isShown(child.props, command.search, command.filtering),
        );
        const rows: ReactElement<CommandMatchable>[][] = [];
        for (let index = 0; index < items.length; index += columns) rows.push(items.slice(index, index + columns));
        content = rows.map((row, index) => (
            <Autocomplete.Row
                key={index}
                className={commandSlot(variant, "gridRow")}
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
                {row}
            </Autocomplete.Row>
        ));
    }

    return (
        <Autocomplete.Group data-slot="command-group" className={commandSlot(variant, "group", className)} {...props}>
            {heading ? (
                <Autocomplete.GroupLabel className={commandSlot(variant, "groupLabel")}>{heading}</Autocomplete.GroupLabel>
            ) : null}
            {content}
        </Autocomplete.Group>
    );
}
