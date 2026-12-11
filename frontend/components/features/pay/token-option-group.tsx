import { useId, type ReactNode } from "react";

type TokenOptionGroupProps = {
    title: string;
    children: ReactNode;
};

export function TokenOptionGroup({ title, children }: TokenOptionGroupProps) {
    const titleId = useId();

    return (
        <div
            role="group"
            aria-labelledby={titleId}
            className="flex flex-col gap-(--gaps-sm)"
        >
            <h3 id={titleId} className="text-label text-text-secondary">
                {title}
            </h3>
            {children}
        </div>
    );
}
