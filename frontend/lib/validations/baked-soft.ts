import { z } from "zod";

export const BAKED_SOFT_VERSION = 1;

export const BAKED_SOFT_STRIDE = 6;

const offset = z.number().int().nonnegative();

export const bakedSoftMetaSchema = z.object({
    version: z.literal(BAKED_SOFT_VERSION),
    kind: z.enum(["cloth", "surface", "points"]),
    rate: z.number().positive(),
    frames: z.number().int().min(2),
    vertices: z.number().int().positive(),
    indices: z.number().int().nonnegative(),
    stride: z.literal(BAKED_SOFT_STRIDE),
    data: z.string().min(1),
    sections: z.object({ indices: offset, uvs: offset, frames: offset }),
    material: z.string().min(1),
    source: z.string().min(1),
});

export type BakedSoftMeta = z.infer<typeof bakedSoftMetaSchema>;
