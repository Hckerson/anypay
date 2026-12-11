import type { CSSProperties } from "react";
import { radioCardParts } from "@/components/ui/radio-group-variants";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const BAYER_SIDE = 4;

const DITHER_TILE = "8px 8px";

const RAMP_BANDS = [
    { reach: "9%", level: 12 },
    { reach: "17%", level: 7 },
    { reach: "25%", level: 3 },
    { reach: "32%", level: 1 },
];

function ditherMask(level: number): CSSProperties {
    const rects = BAYER.flatMap((threshold, index) =>
        threshold < level
            ? [
                  `<rect x='${index % BAYER_SIDE}' y='${Math.floor(index / BAYER_SIDE)}' width='1' height='1'/>`,
              ]
            : [],
    ).join("");
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${BAYER_SIDE} ${BAYER_SIDE}' shape-rendering='crispEdges'>${rects}</svg>`;
    const image = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

    return {
        maskImage: image,
        WebkitMaskImage: image,
        maskSize: DITHER_TILE,
        WebkitMaskSize: DITHER_TILE,
    };
}

const RAMP = RAMP_BANDS.map((band) => ({
    ...band,
    style: { width: band.reach, ...ditherMask(band.level) },
}));

export function RadioGroupCardRamp() {
    return (
        <span aria-hidden="true" className={radioCardParts.ramp}>
            {RAMP.map((band) => (
                <span
                    key={band.level}
                    className={radioCardParts.band}
                    style={band.style}
                />
            ))}
        </span>
    );
}
