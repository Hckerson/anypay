import { Skeleton } from "@/components/ui/skeleton";
import { LOADING_LABEL } from "@/lib/site/constants";
import { SETTINGS_COLUMN, SETTINGS_FRAME, SETTINGS_SURFACE, SETTINGS_TAB_LIST, SETTINGS_TABS } from "@/lib/ui/settings";

const TABS = 6;

const ROWS = 5;

export function SettingsSkeleton() {
    return (
        <div className={SETTINGS_FRAME} aria-busy="true" aria-label={LOADING_LABEL}>
            <div className={SETTINGS_COLUMN}>
                <div className="flex flex-col gap-2">
                    <Skeleton className="h-8 w-40" />
                    <Skeleton className="h-4 w-80 max-w-full" />
                </div>
                <div className={SETTINGS_TABS}>
                    <div className={SETTINGS_TAB_LIST}>
                        {Array.from({ length: TABS }, (_, index) => (
                            <Skeleton key={index} className="h-8 w-28 shrink-0 md:w-full" />
                        ))}
                    </div>
                    <div className="flex flex-col gap-3">
                        <Skeleton className="h-5 w-32" />
                        <div className={SETTINGS_SURFACE}>
                            {Array.from({ length: ROWS }, (_, index) => (
                                <div key={index} className="flex min-h-14 items-center justify-between gap-6 px-4 py-3">
                                    <div className="flex flex-col gap-1.5">
                                        <Skeleton className="h-4 w-24" />
                                        <Skeleton className="h-3 w-48" />
                                    </div>
                                    <Skeleton className="hidden h-8 w-64 sm:block" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
