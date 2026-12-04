import { BufferAttribute, BufferGeometry } from "three";
import type { BakedSoft } from "@/lib/types";
import {
    BAKED_SOFT_STRIDE,
    bakedSoftMetaSchema,
} from "@/lib/validations/baked-soft";

const AXES = 3;
const UV = 2;

export const sampleSoft = (
    bake: BakedSoft,
    progress: number,
    position: Float32Array,
    normal: Float32Array,
) => {
    const exact = Math.min(1, Math.max(0, progress)) * (bake.frames - 1);
    const first = Math.floor(exact);
    const second = Math.min(first + 1, bake.frames - 1);
    const blend = exact - first;
    const size = bake.vertices * BAKED_SOFT_STRIDE;
    const { data } = bake;
    for (let vertex = 0; vertex < bake.vertices; vertex += 1) {
        const a = first * size + vertex * BAKED_SOFT_STRIDE;
        const b = second * size + vertex * BAKED_SOFT_STRIDE;
        for (let axis = 0; axis < AXES; axis += 1) {
            const n = AXES + axis;
            position[vertex * AXES + axis] =
                data[a + axis] + (data[b + axis] - data[a + axis]) * blend;
            normal[vertex * AXES + axis] =
                data[a + n] + (data[b + n] - data[a + n]) * blend;
        }
    }
};

export const softGeometry = (bake: BakedSoft) => {
    const geometry = new BufferGeometry();
    const blank = () =>
        new BufferAttribute(new Float32Array(bake.vertices * AXES), AXES);
    if (bake.indices.length)
        geometry.setIndex(new BufferAttribute(bake.indices, 1));
    geometry.setAttribute("position", blank());
    geometry.setAttribute("normal", blank());
    geometry.setAttribute("uv", new BufferAttribute(bake.uvs, UV));
    return geometry;
};

export const loadBakedSoft = async (metaUrl: string): Promise<BakedSoft> => {
    const meta = bakedSoftMetaSchema.parse(
        await (await fetch(metaUrl)).json(),
    );
    const dataUrl = new URL(meta.data, new URL(metaUrl, window.location.href));
    const buffer = await (await fetch(dataUrl)).arrayBuffer();
    const data = new Float32Array(buffer, meta.sections.frames);
    if (data.length !== meta.frames * meta.vertices * meta.stride)
        throw new Error(`The bake at ${metaUrl} does not match its meta`);
    return {
        rate: meta.rate,
        frames: meta.frames,
        vertices: meta.vertices,
        indices: new Uint32Array(buffer, meta.sections.indices, meta.indices),
        uvs: new Float32Array(buffer, meta.sections.uvs, meta.vertices * UV),
        data,
    };
};
