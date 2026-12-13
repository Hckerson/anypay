import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { RoutingModule } from '../routing/routing.module';
import { SettlementModule } from '../settlement/settlement.module';
import { WalletActivityService } from './activity.service';
import { HistoryService } from './history.service';
import { HoldingsService } from './holdings.service';
import { PreviewService } from './preview.service';
import { ScanController } from './scan.controller';
import { ScanDetailService } from './scan-detail.service';
import { ScanFundingService } from './scan-funding.service';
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
        ScanDetailService,
        ScanFundingService,
        PreviewService,
        TokensService,
        HistoryService,
        WalletActivityService,
    ],
})
export class ScanModule {}
