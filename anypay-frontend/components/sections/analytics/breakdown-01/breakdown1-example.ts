import { BREAKDOWN_OTHER_COLOR } from "@/components/patterns/breakdown";
import { breakdown1Example } from "@/lib/data/analytics/breakdown-01";

const { other, segments, ...rest } = breakdown1Example;

export const breakdown1ExampleProps = {
    ...rest,
    segments: [...segments, { ...other, color: BREAKDOWN_OTHER_COLOR }],
};
