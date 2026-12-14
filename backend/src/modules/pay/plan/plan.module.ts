import { Module } from '@nestjs/common';
import { CheckoutModule } from '../checkout/checkout.module';
import { MarketModule } from '../market/market.module';
import { SettlementModule } from '../settlement/settlement.module';
import { DevnetLegRunner } from './devnet-leg.runner';
import { DevnetPlanService } from './devnet-plan.service';
import { PlanController } from './plan.controller';
import { PlanEntryService } from './plan-entry.service';
import { PlanLegRunner } from './plan-leg.runner';
import { PlanService } from './plan.service';

/** Dust pays the bill: read-only plans across up to three of a wallet's tokens. */
@Module({
    imports: [MarketModule, SettlementModule, CheckoutModule],
    controllers: [PlanController],
    providers: [
        PlanEntryService,
        PlanService,
        PlanLegRunner,
        DevnetPlanService,
        DevnetLegRunner,
    ],
})
export class PlanModule {}
