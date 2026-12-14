import { ImageResponse } from "next/og";
import { MarkTile } from "@/components/brand/mark-tile";
import { APPLE_ICON_PX } from "@/lib/brand/constants";
import { tileColors } from "@/lib/brand/token-colors";

export const size = { width: APPLE_ICON_PX, height: APPLE_ICON_PX };

export const contentType = "image/png";

export default function AppleIcon() {
    return new ImageResponse(
        <MarkTile size={APPLE_ICON_PX} variant="full" {...tileColors()} />,
        size,
    );
}
