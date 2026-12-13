import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { OG_FONT_DIR, OG_FONT_FILES } from "@/lib/brand/constants";

const fonts = OG_FONT_FILES.map(({ file, name, weight }) => ({
    name,
    weight,
    style: "normal" as const,
    data: readFileSync(join(process.cwd(), OG_FONT_DIR, file)),
}));

export const ogFonts = () => fonts;
