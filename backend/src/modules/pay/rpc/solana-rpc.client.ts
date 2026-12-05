import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { RETRY_AFTER_HEADER } from '../../../common/enums/observability';
import { RATE_LIMIT_RESET_HEADER } from '../../../common/enums/external';
import { RPC_TIMEOUT_MS, RPC_URL_ENV } from '../../../common/enums/solana';
import { retryAfterSeconds } from '../../../lib/retry-after';
import { Network } from '../../../../generated/prisma/enums';
import type { JsonRpcBody } from './json-rpc.schema';

/**
 * Posts JSON-RPC to the keyed Helius URL. The URL carries the API key, so it is
 * never logged and fetch errors are not attached as causes.
 */
@Injectable()
export class SolanaRpcClient {
    private readonly logger = new Logger(SolanaRpcClient.name);

    constructor(private readonly config: ConfigService) {}

    async call(network: Network, body: JsonRpcBody): Promise<unknown> {
        const url = this.config.get<string>(RPC_URL_ENV[network]);
        if (!url) {
            this.logger.warn(
                `rpc ${network} skipped: ${RPC_URL_ENV[network]} unset`,
            );
            throw new PayError(PayErrorCode.RPC_UNAVAILABLE);
        }
        const started = performance.now();
        const elapsed = () => Math.round(performance.now() - started);

        let response: Response;
        try {
            response = await fetch(url, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(RPC_TIMEOUT_MS),
            });
        } catch (error) {
            const reason = error instanceof Error ? error.name : 'unknown';
            this.logger.warn(`rpc ${network} ${reason} after ${elapsed()}ms`);
            throw new PayError(PayErrorCode.RPC_UNAVAILABLE);
        }
        this.logger.log(`rpc ${network} ${response.status} ${elapsed()}ms`);

        if (response.status === 429) {
            throw new PayError(PayErrorCode.RATE_LIMITED, {
                retryAfter: retryAfterSeconds(
                    response.headers.get(RETRY_AFTER_HEADER),
                    response.headers.get(RATE_LIMIT_RESET_HEADER),
                    Date.now(),
                ),
            });
        }
        if (!response.ok) {
            throw new PayError(PayErrorCode.RPC_UNAVAILABLE);
        }
        try {
            return (await response.json()) as unknown;
        } catch {
            throw new PayError(PayErrorCode.RPC_UNAVAILABLE);
        }
    }
}
