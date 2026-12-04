import { describe, expect, it } from "vitest";
import { sampleSoft, softGeometry } from "@/lib/stage/baked-soft";
import type { BakedSoft } from "@/lib/types";

const bake: BakedSoft = {
    rate: 24,
    frames: 2,
    vertices: 1,
    indices: new Uint32Array([0, 0, 0]),
    uvs: new Float32Array([0.5, 0.5]),
    data: new Float32Array([0, 1, 0, 0, 1, 0, 2, 3, 4, 1, 0, 0]),
};

describe("sampleSoft", () => {
    it("returns each stored frame exactly at its progress", () => {
        const position = new Float32Array(3);
        const normal = new Float32Array(3);
        sampleSoft(bake, 1, position, normal);
        expect([...position]).toEqual([2, 3, 4]);
        expect([...normal]).toEqual([1, 0, 0]);
    });

    it("interpolates between frames and clamps outside the film", () => {
        const position = new Float32Array(3);
        const normal = new Float32Array(3);
        sampleSoft(bake, 0.5, position, normal);
        expect([...position]).toEqual([1, 2, 2]);
        sampleSoft(bake, -1, position, normal);
        expect([...position]).toEqual([0, 1, 0]);
    });
});

describe("softGeometry", () => {
    it("sizes its attributes from the bake", () => {
        const geometry = softGeometry(bake);
        expect(geometry.getAttribute("position").count).toBe(1);
        expect(geometry.getAttribute("uv").count).toBe(1);
        expect(geometry.getIndex()?.count).toBe(3);
    });

    it("leaves a points bake unindexed", () => {
        const points = { ...bake, indices: new Uint32Array(0) };
        expect(softGeometry(points).getIndex()).toBeNull();
    });
});
