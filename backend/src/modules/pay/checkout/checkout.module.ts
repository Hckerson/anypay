import { Module } from '@nestjs/common';
import { SettlementModule } from '../settlement/settlement.module';
import { VerificationModule } from '../verification/verification.module';
import { CheckoutController } from './checkout.controller';
import { PaymentsService } from './payments.service';
import { FundingService } from './funding.service';
import { MainnetFundingService } from './mainnet-funding.service';
import { MainnetQuotesService } from './mainnet-quotes.service';
import { QuotesService } from './quotes.service';
import { StatusService } from './status.service';

// MARKET_SERVICE is provided by cage4d's market module; import it here once it lands.
@Module({
    imports: [SettlementModule, VerificationModule],
    controllers: [CheckoutController],
    providers: [
        QuotesService,
        MainnetQuotesService,
        PaymentsService,
        StatusService,
        FundingService,
        MainnetFundingService,
    ],
})
export class CheckoutModule {}
