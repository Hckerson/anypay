import {
    MARK_PATHS,
    MARK_TILE_INSET_RATIO,
    MARK_TILE_RADIUS_RATIO,
    MARK_VIEWBOX,
    type MarkVariant,
} from "@/lib/brand/constants";

type MarkTileProps = {
    size: number;
    variant: MarkVariant;
    fill: string;
    ink: string;
};

export function MarkTile({ size, variant, fill, ink }: MarkTileProps) {
    const paths = MARK_PATHS[variant];
    const inset = Math.round(size * MARK_TILE_INSET_RATIO);
    const markSize = size - inset * 2;
    return (
        <div
            style={{
                width: size,
                height: size,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: fill,
                borderRadius: size * MARK_TILE_RADIUS_RATIO,
            }}
        >
            <svg
                width={markSize}
                height={markSize}
                viewBox={MARK_VIEWBOX}
                fill={ink}
            >
                {paths.pieces.map((d) => (
                    <path key={d} d={d} />
                ))}
                <path d={paths.settled} />
            </svg>
        </div>
    );
}
