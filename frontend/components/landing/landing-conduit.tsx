"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { LandingConduitMask } from "@/components/landing/landing-conduit-mask";
import {
    CONDUIT,
    conduitPoints,
    lengthAtY,
    roundedPath,
} from "@/lib/landing/conduit";

type Geometry = {
    height: number;
    d: string;
    nodes: number[];
    stages: [number, number][];
};

const EMPTY: Geometry = { height: 0, d: "", nodes: [], stages: [] };
const SAMPLE_STEP = 6;

export function LandingConduit() {
    const root = useRef<SVGSVGElement>(null);
    const lit = useRef<SVGPathElement>(null);
    const head = useRef<SVGCircleElement>(null);
    const [geometry, setGeometry] = useState<Geometry>(EMPTY);
    const id = useId();
    const mask = `${id}-stage`;

    useLayoutEffect(() => {
        const page = root.current?.parentElement;
        if (!page) return;
        const measure = () => {
            const top = page.getBoundingClientRect().top + scrollY;
            const sections = [
                ...page.querySelectorAll<HTMLElement>(
                    ":scope > section, :scope > * > section",
                ),
            ];
            const at = (el: HTMLElement) =>
                Math.round(el.getBoundingClientRect().top + scrollY - top);
            const cuts = sections.map(at).filter((y) => y > 0);
            const stages = sections
                .filter((el) => el.classList.contains("on-stage"))
                .map((el): [number, number] => [
                    at(el),
                    at(el) + el.offsetHeight,
                ]);
            const height = page.offsetHeight;
            setGeometry({
                height,
                d: roundedPath(conduitPoints(height, cuts)),
                nodes: cuts.filter(
                    (y) => y > CONDUIT.jog && y < height - CONDUIT.jog,
                ),
                stages,
            });
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(page);
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        const svg = root.current;
        const path = lit.current;
        const dot = head.current;
        if (!svg || !path || !dot || !geometry.d) return;
        const total = path.getTotalLength();
        const samples: [number, number][] = [];
        for (let l = 0; l <= total; l += SAMPLE_STEP)
            samples.push([path.getPointAtLength(l).y, l]);
        samples.push([geometry.height, total]);
        const nodes = [
            ...svg.querySelectorAll<SVGCircleElement>("[data-node]"),
        ];
        const nodeLengths = geometry.nodes.map((y) => lengthAtY(samples, y));
        path.style.strokeDasharray = `${total} ${total}`;
        let frame = 0;
        let closed = false;
        const paint = () => {
            frame = 0;
            const top = svg.getBoundingClientRect().top + scrollY;
            const room = document.documentElement.scrollHeight - innerHeight;
            const progress =
                room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 1;
            const y = scrollY - top + innerHeight * progress;
            const length = progress >= 0.995 ? total : lengthAtY(samples, y);
            path.style.strokeDashoffset = String(total - length);
            const point = path.getPointAtLength(length);
            dot.style.transform = `translate(${point.x}px, ${point.y}px)`;
            nodes.forEach((n, i) =>
                n.toggleAttribute("data-lit", nodeLengths[i] <= length),
            );
            if (!closed && progress >= 0.98) {
                closed = true;
                svg.setAttribute("data-closed", "");
                dispatchEvent(
                    new CustomEvent("wow:moment", {
                        detail: { name: "landing-seam-closed" },
                    }),
                );
            }
        };
        const queue = () => {
            if (!frame) frame = requestAnimationFrame(paint);
        };
        paint();
        addEventListener("scroll", queue, { passive: true });
        addEventListener("resize", queue);
        return () => {
            cancelAnimationFrame(frame);
            removeEventListener("scroll", queue);
            removeEventListener("resize", queue);
        };
    }, [geometry]);

    return (
        <svg
            ref={root}
            aria-hidden
            width={CONDUIT.width}
            height={geometry.height}
            className="landing-conduit"
            viewBox={`0 0 ${CONDUIT.width} ${geometry.height || 1}`}
        >
            <LandingConduitMask
                id={mask}
                height={geometry.height}
                stages={geometry.stages}
            />
            <g mask={`url(#${mask})`}>
                <path d={geometry.d} data-track="" />
                <path ref={lit} d={geometry.d} data-lit-path="" />
                {geometry.nodes.map((y, i) => (
                    <circle
                        key={y}
                        data-node=""
                        cx={i % 2 === 0 ? CONDUIT.lanes[1] : CONDUIT.lanes[0]}
                        cy={y + CONDUIT.jog / 2}
                        r={CONDUIT.nodeRadius}
                    />
                ))}
            </g>
            <circle ref={head} data-head="" r={4} />
        </svg>
    );
}
