import { ADDRESS_ELLIPSIS, ADDRESS_VISIBLE_CHARS } from "@/lib/constants";

export const shortAddress = (address: string): string =>
    address.length <= ADDRESS_VISIBLE_CHARS * 2
        ? address
        : `${address.slice(0, ADDRESS_VISIBLE_CHARS)}${ADDRESS_ELLIPSIS}${address.slice(-ADDRESS_VISIBLE_CHARS)}`;
