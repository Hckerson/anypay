import { FLOW_OUTCOMES } from "@/lib/analytics/constants";
import { splitTotal } from "@/lib/analytics/split-total";
import type { DeviceMix } from "@/lib/analytics/traffic-model";
import type { WebAnalyticsData } from "@/lib/types/web-analytics";

type FlowInput = Pick<WebAnalyticsData, "landings" | "pages" | "sources">;

export function buildFlow(
    mix: DeviceMix,
    sessions: number,
    { landings, pages, sources }: FlowInput,
) {
    const sourceSessions = splitTotal(
        sessions,
        sources.map((source) =>
            mix.devices.reduce(
                (sum, item) => sum + item.weight * source.weights[item.index],
                0,
            ),
        ),
    );
    const links = sources.flatMap((source, index) => {
        const targets = Object.entries(landings[source.id]);
        return splitTotal(
            sourceSessions[index],
            targets.map(([, value]) => value),
        ).map((value, target) => ({
            source: source.id,
            target: targets[target][0],
            value,
        }));
    });
    const bounceShift = (mix.weighted("bounce") - 42) / 100;
    const outcomes = pages.flatMap((page) => {
        const landed = links
            .filter((link) => link.target === page.id)
            .reduce((sum, link) => sum + link.value, 0);
        const signedUp = Math.round(landed * page.signedUp);
        const browsed = Math.round(
            landed * Math.max(0, page.browsed - bounceShift),
        );
        return [
            {
                source: page.id,
                target: FLOW_OUTCOMES.signedUp.id,
                value: signedUp,
            },
            {
                source: page.id,
                target: FLOW_OUTCOMES.browsed.id,
                value: browsed,
            },
            {
                source: page.id,
                target: FLOW_OUTCOMES.bounced.id,
                value: landed - signedUp - browsed,
            },
        ];
    });

    return {
        links: [...links, ...outcomes],
        nodes: [
            ...sources.map(({ id, label }) => ({ id, label })),
            ...pages.map(({ id, label }) => ({ id, label })),
            { ...FLOW_OUTCOMES.signedUp },
            { ...FLOW_OUTCOMES.browsed },
            { ...FLOW_OUTCOMES.bounced, kind: "exit" as const },
        ],
    };
}
