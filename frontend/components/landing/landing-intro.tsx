import type { ReactNode } from "react";
import {
    LANDING_BODY,
    LANDING_EYEBROW,
    LANDING_EYEBROW_STAGE,
    LANDING_H2,
    LANDING_INTRO_LEAD,
} from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

type LandingIntroProps = {
    id: string;
    eyebrow: string;
    lead: string;
    rest: string;
    stage?: boolean;
    center?: boolean;
    split?: boolean;
    children?: ReactNode;
};

export function LandingIntro({
    id,
    eyebrow,
    lead,
    rest,
    stage = false,
    center = false,
    split = false,
    children,
}: LandingIntroProps) {
    return (
        <div
            className={cn(
                "flex flex-col gap-(--gaps-md)",
                center && "items-center text-center",
            )}
        >
            <p className={stage ? LANDING_EYEBROW_STAGE : LANDING_EYEBROW}>
                {eyebrow}
            </p>
            {split ? (
                <>
                    <h2 id={id} className={LANDING_H2}>
                        <span>{lead}</span>
                    </h2>
                    <p className={LANDING_INTRO_LEAD}>{rest}</p>
                </>
            ) : (
                <h2 id={id} className={LANDING_H2}>
                    <span>{lead}</span> <span>{rest}</span>
                </h2>
            )}
            {children ? <div className={LANDING_BODY}>{children}</div> : null}
        </div>
    );
}
