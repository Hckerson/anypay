import { Fragment, type ReactNode } from "react";
import { METHOD_META } from "@/lib/ui/bill-checkout";

type MethodMetaProps = { items: { key: string; node: ReactNode }[] };

export function MethodMeta({ items }: MethodMetaProps) {
    return (
        <span className={METHOD_META}>
            {items.map(({ key, node }, index) => (
                <Fragment key={key}>
                    {index > 0 ? <span aria-hidden>•</span> : null}
                    <span className="inline-flex items-center gap-0.5">{node}</span>
                </Fragment>
            ))}
        </span>
    );
}
