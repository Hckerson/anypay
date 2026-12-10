import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Connection } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { RPC_URL_ENV } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import { connectionConfig, mapRpcError } from './rpc-errors';

/**
 * The mainnet RPC connection. Its URL carries the API key, so neither the URL nor
 * a raw RPC error (which may quote it) is ever logged or attached as a cause.
 */
@Injectable()
export class MainnetConnection {
    private readonly logger = new Logger(MainnetConnection.name);
    private connection?: Connection;

    constructor(private readonly config: ConfigService) {}

    async run<T>(op: (connection: Connection) => Promise<T>): Promise<T> {
        const connection = this.connect();
        try {
            return await op(connection);
        } catch (error) {
            const mapped = mapRpcError(error);
            if (
                !(error instanceof PayError) &&
                mapped.code === PayErrorCode.RPC_UNAVAILABLE
            ) {
                const reason = error instanceof Error ? error.name : 'unknown';
                this.logger.warn(`mainnet rpc failed: ${reason}`);
            }
            throw mapped;
        }
    }

    private connect(): Connection {
        if (this.connection) return this.connection;
        const url = this.config.get<string>(RPC_URL_ENV[Network.MAINNET]);
        if (!url) {
            this.logger.warn(`${RPC_URL_ENV[Network.MAINNET]} unset`);
            throw new PayError(PayErrorCode.RPC_UNAVAILABLE);
        }
        this.connection = new Connection(url, connectionConfig());
        return this.connection;
    }
}
