import { Module } from '@nestjs/common';
import { DevnetConnection } from './devnet-connection';
import { SettlementService } from './settlement.service';

@Module({
    providers: [SettlementService, DevnetConnection],
    exports: [SettlementService, DevnetConnection],
})
export class SettlementModule {}
