import type { RefObject } from "react";
import { MAIN_CONTENT_ID } from "@/lib/constants";

export const MAIN_CONTAINER: RefObject<HTMLElement | null> = {
    get current() {
        return typeof document === "undefined" ? null : document.getElementById(MAIN_CONTENT_ID);
    },
    set current(_value) {},
};
