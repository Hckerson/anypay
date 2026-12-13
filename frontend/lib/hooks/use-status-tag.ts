import { useEffect, useState } from "react";
import {
    STATUS_TAG_ANNOUNCE_MS,
    type StatusTagState,
    type TagState,
    type UseStatusTagOptions,
} from "@/lib/ui/status-tag";

export function useStatusTag<K extends string>({
    state,
    states,
    announceAfter = STATUS_TAG_ANNOUNCE_MS,
}: UseStatusTagOptions<K>): StatusTagState<K> {
    const current = states[state];
    const [settled, setSettled] = useState(current.label);

    useEffect(() => {
        const timer = setTimeout(() => setSettled(current.label), announceAfter);
        return () => clearTimeout(timer);
    }, [current.label, announceAfter]);

    const labels = (Object.values(states) as TagState[]).map((entry) => entry.label);

    return { current, key: state, labels, settled };
}
