import { Module } from '@nestjs/common';
import { RpcController } from './rpc.controller';
import { RpcService } from './rpc.service';
import { SolanaRpcClient } from './solana-rpc.client';

@Module({
    controllers: [RpcController],
    providers: [RpcService, SolanaRpcClient],
})
export class RpcModule {}
