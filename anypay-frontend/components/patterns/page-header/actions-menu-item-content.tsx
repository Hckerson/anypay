import { renderTag } from "@/components/patterns/tag";
import type { ActionsMenuItem } from "@/lib/types/page-header";

export interface ActionsMenuItemContentProps {
    item: ActionsMenuItem;
}

export function ActionsMenuItemContent({ item }: ActionsMenuItemContentProps) {
    return (
        <>
            {item.icon}
            {item.label}
            {item.badge !== undefined && (
                <span className="ms-auto flex ps-4">
                    {renderTag(item.badge)}
                </span>
            )}
        </>
    );
}
