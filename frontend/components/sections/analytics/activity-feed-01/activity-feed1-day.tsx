import {
    ActivityFeed,
    ActivityFeedItem,
    ActivityTime,
} from "@/components/patterns/activity-feed";
import { Tag } from "@/components/patterns/tag";
import { PersonAvatar } from "@/components/patterns/team";
import type { Activity } from "@/lib/types/analytics-sections";

interface ActivityFeed1DayProps {
    day: { items: Activity[]; key: string; label: string };
    headingId: string;
    now: Date;
    timeZone: string;
}

export const ActivityFeed1Day = ({
    day,
    headingId,
    now,
    timeZone,
}: ActivityFeed1DayProps) => (
    <section
        aria-labelledby={headingId}
        className="flex flex-col gap-1 border-t pt-3"
    >
        <h3
            id={headingId}
            className="text-muted-foreground flex items-center justify-between text-xs font-medium"
        >
            {day.label}
            <Tag>
                {day.items.length}
                <span className="sr-only">
                    {day.items.length === 1 ? " update" : " updates"}
                </span>
            </Tag>
        </h3>
        <ActivityFeed>
            {day.items.map((activity) => (
                <ActivityFeedItem
                    key={activity.id}
                    className="items-start py-2"
                >
                    <PersonAvatar
                        className="-my-0.5"
                        person={activity.actor}
                        size="sm"
                    />
                    <p className="min-w-0 flex-1 text-sm">
                        <span className="font-medium">
                            {activity.actor.name}
                        </span>{" "}
                        <span className="text-muted-foreground">
                            {activity.action}
                        </span>
                        {activity.target && (
                            <>
                                {" "}
                                <span className="font-medium break-words">
                                    {activity.target}
                                </span>
                            </>
                        )}
                    </p>
                    <ActivityTime
                        className="pt-0.5 tabular-nums"
                        date={activity.at}
                        now={now}
                        timeZone={timeZone}
                    />
                </ActivityFeedItem>
            ))}
        </ActivityFeed>
    </section>
);
