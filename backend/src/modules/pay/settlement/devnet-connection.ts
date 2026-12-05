import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Connection, SendTransactionError } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { RPC_URL_ENV } from '../../../common/enums/solana';
import { BLOCKHASH_NOT_FOUND } from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';

/**
 * The devnet RPC connection. Its URL carries the API key, so neither the URL nor
 * a raw RPC error (which may quote it) is ever logged or attached as a cause.
 */
@Injectable()
export class DevnetConnection {
    private readonly logger = new Logger(DevnetConnection.name);
    private connection?: Connection;

    constructor(private readonly config: ConfigService) {}

    async run<T>(op: (connection: Connection) => Promise<T>): Promise<T> {
        const connection = this.connect();
        try {
            return await op(connection);
        } catch (error) {
            if (error instanceof PayError) throw error;
            if (error instanceof SendTransactionError) {
                throw new PayError(
                    error.message.includes(BLOCKHASH_NOT_FOUND)
                        ? PayErrorCode.QUOTE_EXPIRED
                        : PayErrorCode.VALIDATION,
                );
            }
            const reason = error instanceof Error ? error.name : 'unknown';
            this.logger.warn(`devnet rpc failed: ${reason}`);
            throw new PayError(PayErrorCode.RPC_UNAVAILABLE);
        }
    }

    private connect(): Connection {
        if (this.connection) return this.connection;
        const url = this.config.get<string>(RPC_URL_ENV[Network.DEVNET]);
        if (!url) {
            this.logger.warn(`${RPC_URL_ENV[Network.DEVNET]} unset`);
            throw new PayError(PayErrorCode.RPC_UNAVAILABLE);
        }
        this.connection = new Connection(url, {
            commitment: 'confirmed',
            disableRetryOnRateLimit: true,
        });
        return this.connection;
    }
}
