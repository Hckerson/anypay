import { AnnouncerRegion } from "@/components/common/announcer-region";
import { ANNOUNCE_POLITENESS } from "@/lib/constants";

export function Announcer() {
    return ANNOUNCE_POLITENESS.map((politeness) => (
        <AnnouncerRegion key={politeness} politeness={politeness} />
    ));
}
