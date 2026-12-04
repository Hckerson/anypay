import type { ComponentProps } from "react";
import type { Sankey } from "recharts";
import type { useFlowChart } from "@/components/patterns/flow/use-flow-chart";
import {
    LABEL_GAP,
    TOOLTIP_HEIGHT,
    TWO_LINE_LABEL_HEIGHT,
} from "@/components/patterns/flow/flow-constants";

type SankeyMouseEnter = NonNullable<
    ComponentProps<typeof Sankey>["onMouseEnter"]
>;

export function flowPointer(
    flow: ReturnType<typeof useFlowChart>,
    height: number,
): SankeyMouseEnter {
    return (item, type) => {
        if (type === "link" && "linkWidth" in item) {
            const link = flow.links[item.index];
            if (link && !flow.isGap(link.source) && !flow.isGap(link.target)) {
                flow.setActive({ link: item.index });
            }
        }
        if (type === "node" && "payload" in item && "id" in item.payload) {
            const id = String(item.payload.id);
            const { payload } = item;
            const centre =
                "y" in payload && "dy" in payload
                    ? payload.y + payload.dy / 2
                    : 0;
            const clear = TWO_LINE_LABEL_HEIGHT / 2 + LABEL_GAP * 2;
            const tooltipY =
                centre + clear + TOOLTIP_HEIGHT <= height
                    ? centre + clear
                    : centre - clear - TOOLTIP_HEIGHT;
            if (!flow.isGap(id)) flow.setActive({ node: id, tooltipY });
        }
    };
}
