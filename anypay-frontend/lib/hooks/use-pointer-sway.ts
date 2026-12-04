import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector2 } from "three";
import { smoothDamp } from "@/lib/stage/ease";

export const usePointerSway = (smoothing: number) => {
    const pointer = useRef<[number, number]>([0, 0]);
    const present = useRef(false);
    const sway = useMemo(() => new Vector2(), []);
    const velocity = useRef<[number, number]>([0, 0]);

    useEffect(() => {
        const move = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            pointer.current = [
                (event.clientX / window.innerWidth) * 2 - 1,
                (event.clientY / window.innerHeight) * 2 - 1,
            ];
            present.current = true;
        };
        const leave = () => {
            present.current = false;
        };
        window.addEventListener("pointermove", move, { passive: true });
        document.documentElement.addEventListener("pointerleave", leave);
        return () => {
            window.removeEventListener("pointermove", move);
            document.documentElement.removeEventListener("pointerleave", leave);
        };
    }, []);

    useFrame((_, delta) => {
        const x = smoothDamp(
            sway.x,
            pointer.current[0],
            velocity.current[0],
            smoothing,
            delta,
        );
        const y = smoothDamp(
            sway.y,
            pointer.current[1],
            velocity.current[1],
            smoothing,
            delta,
        );
        sway.set(x.value, y.value);
        velocity.current = [x.velocity, y.velocity];
    });

    return { sway, pointer, present };
};
