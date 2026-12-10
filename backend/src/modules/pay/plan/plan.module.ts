import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { SettlementModule } from '../settlement/settlement.module';
import { PlanController } from './plan.controller';
import { PlanEntryService } from './plan-entry.service';
import { PlanLegRunner } from './plan-leg.runner';
import { PlanService } from './plan.service';

/** Dust pays the bill: read-only plans across up to three of a wallet's tokens. */
@Module({
    imports: [MarketModule, SettlementModule],
    controllers: [PlanController],
    providers: [PlanEntryService, PlanService, PlanLegRunner],
})
export class PlanModule {}
