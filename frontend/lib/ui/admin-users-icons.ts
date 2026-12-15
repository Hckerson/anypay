import {
    ArrowDown01Icon,
    ArrowDownIcon,
    ArrowUpIcon,
    Cancel01Icon,
    CheckIcon,
    FilterIcon,
    Key01Icon,
    LaptopIcon,
    Login01Icon,
    Mail01Icon,
    MoreHorizontalIcon,
    Search01Icon,
    SecurityCheckIcon,
    SecurityWarningIcon,
    SentIcon,
    SmartPhone01Icon,
    UserAdd01Icon,
    UserBlock01Icon,
    UserCheck01Icon,
    UserRemove01Icon,
    UserSettings01Icon,
    ArrowUpRight01Icon,
    ArrowLeft01Icon,
    Delete02Icon,
} from "@hugeicons/core-free-icons";
import type { UserActivityKind, UserDeviceKind } from "@/lib/types/users";

export const DEVL_ICON_STROKE = 2;

export const DEVL_ICONS = {
    sortUp: ArrowUpIcon,
    sortDown: ArrowDownIcon,
    check: CheckIcon,
    chevronDown: ArrowDown01Icon,
    more: MoreHorizontalIcon,
    filter: FilterIcon,
    search: Search01Icon,
    send: SentIcon,
    shieldOn: SecurityCheckIcon,
    shieldOff: SecurityWarningIcon,
    userAdd: UserAdd01Icon,
    userCog: UserSettings01Icon,
    userRemove: UserRemove01Icon,
    userCheck: UserCheck01Icon,
    userBlock: UserBlock01Icon,
    close: Cancel01Icon,
    open: ArrowUpRight01Icon,
    back: ArrowLeft01Icon,
    trash: Delete02Icon,
} as const;

export const DEVL_ACTIVITY_ICONS: Record<UserActivityKind, typeof CheckIcon> = {
    signin: Login01Icon,
    role: UserSettings01Icon,
    key: Key01Icon,
    join: UserCheck01Icon,
    invite: Mail01Icon,
    suspend: UserBlock01Icon,
    "2fa": SecurityCheckIcon,
};

export const DEVL_DEVICE_ICONS: Record<UserDeviceKind, typeof CheckIcon> = {
    laptop: LaptopIcon,
    phone: SmartPhone01Icon,
};
