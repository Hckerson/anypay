"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { SELECT_GROUP_LABEL, SELECT_LABEL, SELECT_SEPARATOR } from "@/lib/ui/select-styles";
import { cn } from "@/lib/utils/cn";

function Select<Value, Multiple extends boolean | undefined = false>(
    props: SelectPrimitive.Root.Props<Value, Multiple>,
) {
    return <SelectPrimitive.Root {...props} />;
}

function SelectGroup(props: SelectPrimitive.Group.Props) {
    return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

function SelectBackdrop(props: SelectPrimitive.Backdrop.Props) {
    return <SelectPrimitive.Backdrop data-slot="select-backdrop" {...props} />;
}

function SelectPortal(props: SelectPrimitive.Portal.Props) {
    return <SelectPrimitive.Portal data-slot="select-portal" {...props} />;
}

function SelectValue(props: SelectPrimitive.Value.Props) {
    return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

function SelectGroupLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
    return (
        <SelectPrimitive.GroupLabel
            data-slot="select-group-label"
            className={cn(SELECT_GROUP_LABEL, className)}
            {...props}
        />
    );
}

function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
    return (
        <SelectPrimitive.Separator
            data-slot="select-separator"
            className={cn(SELECT_SEPARATOR, className)}
            {...props}
        />
    );
}

function SelectLabel({ className, ...props }: SelectPrimitive.Label.Props) {
    return <SelectPrimitive.Label data-slot="select-label" className={cn(SELECT_LABEL, className)} {...props} />;
}

function SelectList(props: SelectPrimitive.List.Props) {
    return <SelectPrimitive.List data-slot="select-list" {...props} />;
}

export {
    Select,
    SelectBackdrop,
    SelectGroup,
    SelectGroupLabel,
    SelectLabel,
    SelectList,
    SelectPortal,
    SelectSeparator,
    SelectValue,
};
export { SelectContent } from "@/components/ui/select-content";
export { SelectItem } from "@/components/ui/select-item";
export { SelectTrigger } from "@/components/ui/select-trigger";
export { selectTriggerVariants } from "@/lib/ui/select-styles";
