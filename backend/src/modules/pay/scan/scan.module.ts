import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { RoutingModule } from '../routing/routing.module';
import { SettlementModule } from '../settlement/settlement.module';
import { HoldingsService } from './holdings.service';
import { PreviewService } from './preview.service';
import { ScanController } from './scan.controller';
import { ScanService } from './scan.service';
import { TokenCostService } from './token-cost.service';
import { TokensController } from './tokens.controller';
import { TokensService } from './tokens.service';

@Module({
    imports: [MarketModule, RoutingModule, SettlementModule],
    controllers: [ScanController, TokensController],
    providers: [
        HoldingsService,
        TokenCostService,
        ScanService,
        PreviewService,
        TokensService,
    ],
})
export class ScanModule {}
