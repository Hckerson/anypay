import { AddressCopy } from "@/components/common/address-copy";
import {
    ADDRESS_ELLIPSIS,
    ADDRESS_VISIBLE_CHARS,
    NEW_TAB_HINT,
} from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

type AddressProps = {
    value: string;
    chars?: number;
    copy?: boolean;
    href?: string;
    className?: string;
};

const shorten = (value: string, chars: number): string =>
    value.length > chars * 2 + 1
        ? `${value.slice(0, chars)}${ADDRESS_ELLIPSIS}${value.slice(-chars)}`
        : value;

export function Address({
    value,
    chars = ADDRESS_VISIBLE_CHARS,
    copy,
    href,
    className,
}: AddressProps) {
    const text = (
        <>
            <span aria-hidden className="print:hidden">
                {shorten(value, chars)}
            </span>
            <span className="sr-only print:not-sr-only">{value}</span>
        </>
    );

    return (
        <span
            dir="ltr"
            className={cn(
                "inline-flex items-center gap-1 font-mono whitespace-nowrap",
                className,
            )}
        >
            {href ? (
                <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={value}
                    className="text-primary-dark rounded-xs underline-offset-4 hover:underline"
                >
                    {text}
                    <span className="sr-only"> {NEW_TAB_HINT}</span>
                </a>
            ) : (
                <span title={value}>{text}</span>
            )}
            {copy ? <AddressCopy value={value} /> : null}
        </span>
    );
}
