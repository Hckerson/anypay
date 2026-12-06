import { Module } from '@nestjs/common';
import { SettlementModule } from '../settlement/settlement.module';
import { VerificationModule } from '../verification/verification.module';
import { MarketModule } from '../market/market.module';
import { CheckoutController } from './checkout.controller';
import { PaymentsService } from './payments.service';
import { FundingService } from './funding.service';
import { MainnetFundingService } from './mainnet-funding.service';
import { MainnetQuotesService } from './mainnet-quotes.service';
import { QuotesService } from './quotes.service';
import { StatusService } from './status.service';

@Module({
    imports: [SettlementModule, VerificationModule, MarketModule],
    controllers: [CheckoutController],
    providers: [
        QuotesService,
        MainnetQuotesService,
        PaymentsService,
        StatusService,
        FundingService,
        MainnetFundingService,
    ],
    // Blink and Solana Pay requests wrap the same quote engine (brief §4, QuoteService seam).
    exports: [QuotesService],
})
export class CheckoutModule {}
