import { z } from 'zod';

/** Token amounts arrive as decimal strings of base units; they become bigint, never Number. */
const baseUnits = z.string().regex(/^\d+$/);

const routeStepSchema = z.object({
    percent: z.number(),
    swapInfo: z.object({ label: z.string() }),
});

export const jupiterOrderSchema = z.object({
    inAmount: baseUnits,
    outAmount: baseUnits,
    swapMode: z.string(),
    router: z.string().nullish(),
    swapType: z.string().nullish(),
    priceImpactPct: z.string().nullish(),
    routePlan: z.array(routeStepSchema),
});

const instructionSchema = z.object({
    programId: z.string(),
    accounts: z.array(
        z.object({
            pubkey: z.string(),
            isSigner: z.boolean(),
            isWritable: z.boolean(),
        }),
    ),
    data: z.string(),
});

export const jupiterBuildSchema = z.object({
    inAmount: baseUnits,
    outAmount: baseUnits,
    otherAmountThreshold: baseUnits,
    computeBudgetInstructions: z.array(instructionSchema),
    setupInstructions: z.array(instructionSchema),
    swapInstruction: instructionSchema,
    cleanupInstruction: instructionSchema.nullish(),
    otherInstructions: z.array(instructionSchema).default([]),
    tipInstruction: instructionSchema.nullish(),
    addressesByLookupTableAddress: z.record(z.string(), z.array(z.string())),
});

export type JupiterOrder = z.infer<typeof jupiterOrderSchema>;
export type JupiterBuild = z.infer<typeof jupiterBuildSchema>;
export type JupiterInstruction = z.infer<typeof instructionSchema>;
