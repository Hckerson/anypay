import { ImageResponse } from "next/og";
import { MarkTile } from "@/components/brand/mark-tile";
import { ICON_PX } from "@/lib/brand/constants";
import { tileColors } from "@/lib/brand/token-colors";

export const size = { width: ICON_PX, height: ICON_PX };

export const contentType = "image/png";

export default function Icon() {
    return new ImageResponse(<MarkTile size={ICON_PX} variant="glyph" {...tileColors()} />, size);
}
