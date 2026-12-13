import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Color from "colorjs.io";
import {
    OG_COLOR_ROLES,
    type OgColors,
    TILE_COLOR_ROLES,
    TOKEN_FILE,
} from "@/lib/brand/constants";

const lightTheme = () => {
    const css = readFileSync(join(process.cwd(), TOKEN_FILE), "utf8");
    return css.slice(0, css.indexOf(".dark"));
};

const tokenHex = (css: string, token: string) => {
    const match = new RegExp(`${token}:\\s*([^;]+);`).exec(css);
    if (!match) throw new Error(`Missing token ${token}`);
    return new Color(match[1].trim())
        .to("srgb")
        .toGamut()
        .toString({ format: "hex" });
};

const tokenHexes = <K extends string>(roles: Record<K, string>) => {
    const css = lightTheme();
    return Object.fromEntries(
        Object.entries<string>(roles).map(([key, token]) => [key, tokenHex(css, token)]),
    ) as Record<K, string>;
};

export const tileColors = () => tokenHexes(TILE_COLOR_ROLES);

export const ogColors = (): OgColors => tokenHexes(OG_COLOR_ROLES);
