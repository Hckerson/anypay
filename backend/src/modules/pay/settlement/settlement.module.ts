import { Module } from '@nestjs/common';
import { RoutingModule } from '../routing/routing.module';
import { ChainReader } from './chain-reader.service';
import { DevnetConnection } from './devnet-connection';
import { MainnetConnection } from './mainnet-connection';
import { MainnetSwapBuilder } from './mainnet-swap.builder';
import { SettlementService } from './settlement.service';

@Module({
    imports: [RoutingModule],
    providers: [
        SettlementService,
        ChainReader,
        DevnetConnection,
        MainnetConnection,
        MainnetSwapBuilder,
    ],
    exports: [
        SettlementService,
        ChainReader,
        DevnetConnection,
        MainnetConnection,
        MainnetSwapBuilder,
    ],
})
export class SettlementModule {}
