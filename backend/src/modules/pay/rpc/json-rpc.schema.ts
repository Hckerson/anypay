import { z } from 'zod';
import { JSON_RPC_VERSION } from '../../../common/enums/solana';

const jsonRpcIdSchema = z.union([z.string(), z.number(), z.null()]);

const jsonRpcCallSchema = z.object({
    jsonrpc: z.literal(JSON_RPC_VERSION),
    id: jsonRpcIdSchema.optional(),
    method: z.string(),
    params: z.unknown().optional(),
});

/**
 * A single JSON-RPC call or a batch. Zod rather than class-validator: the body is
 * an object-or-array union, which a DTO class cannot express.
 */
export const jsonRpcBodySchema = z.union([
    jsonRpcCallSchema,
    z.array(jsonRpcCallSchema).min(1),
]);

export type JsonRpcBody = z.infer<typeof jsonRpcBodySchema>;
export type JsonRpcId = z.infer<typeof jsonRpcIdSchema>;

export interface JsonRpcErrorResponse {
    jsonrpc: typeof JSON_RPC_VERSION;
    id: JsonRpcId;
    error: { code: number; message: string };
}
