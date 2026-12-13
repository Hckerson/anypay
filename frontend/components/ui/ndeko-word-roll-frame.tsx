import type { ReactNode } from "react";
import { NdekoAnimatedSize } from "@/components/ui/ndeko-animated-size";

type NdekoWordRollFrameProps = { labels: readonly string[] | undefined; children: ReactNode };

export function NdekoWordRollFrame({ labels, children }: NdekoWordRollFrameProps) {
    if (labels !== undefined && labels.length > 0) {
        return (
            <span aria-hidden="true" className="inline-grid">
                {labels.map((label, index) => (
                    <span key={`${index}-${label}`} className="invisible col-start-1 row-start-1 whitespace-pre">
                        {label}
                    </span>
                ))}
                <span className="col-start-1 row-start-1 flex items-baseline">{children}</span>
            </span>
        );
    }
    return (
        <NdekoAnimatedSize as="span" axis="width" contentClassName="flex items-baseline" aria-hidden="true">
            {children}
        </NdekoAnimatedSize>
    );
}
