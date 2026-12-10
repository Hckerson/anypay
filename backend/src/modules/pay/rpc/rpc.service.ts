import { Injectable } from '@nestjs/common';
import {
    JSON_RPC_INVALID_REQUEST,
    JSON_RPC_METHOD_NOT_FOUND,
    JSON_RPC_VERSION,
    RPC_PROXY_ALLOWED_METHODS,
} from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import {
    type JsonRpcErrorResponse,
    type JsonRpcId,
    jsonRpcBodySchema,
} from './json-rpc.schema';
import { SolanaRpcClient } from './solana-rpc.client';

const rpcError = (
    id: JsonRpcId,
    code: number,
    message: string,
): JsonRpcErrorResponse => ({
    jsonrpc: JSON_RPC_VERSION,
    id,
    error: { code, message },
});

@Injectable()
export class RpcService {
    constructor(private readonly rpc: SolanaRpcClient) {}

    /** Forwards allow-listed read calls; a batch with any other method is rejected whole. */
    async forward(network: Network, body: unknown): Promise<unknown> {
        const parsed = jsonRpcBodySchema.safeParse(body);
        if (!parsed.success) {
            return rpcError(null, JSON_RPC_INVALID_REQUEST, 'Invalid Request');
        }
        const calls = Array.isArray(parsed.data) ? parsed.data : [parsed.data];
        const blocked = calls.find(
            (call) => !RPC_PROXY_ALLOWED_METHODS.includes(call.method),
        );
        if (blocked) {
            return rpcError(
                Array.isArray(parsed.data) ? null : (blocked.id ?? null),
                JSON_RPC_METHOD_NOT_FOUND,
                `Method not allowed: ${blocked.method}`,
            );
        }
        return this.rpc.call(network, parsed.data);
    }
}
