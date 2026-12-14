import { Module } from '@nestjs/common';
import { SettlementModule } from '../settlement/settlement.module';
import { VerificationModule } from '../verification/verification.module';
import { MarketModule } from '../market/market.module';
import { CheckoutController } from './checkout.controller';
import { BatchQuotesService } from './batch-quotes.service';
import { BatchFundingService } from './batch-funding.service';
import { DevnetQuotesService } from './devnet-quotes.service';
import { PaymentsService } from './payments.service';
import { FundingService } from './funding.service';
import { MainnetFundingService } from './mainnet-funding.service';
import { MainnetQuotesService } from './mainnet-quotes.service';
import { QuotesService } from './quotes.service';
import { SignedPayments } from './signed-payment';
import { StatusService } from './status.service';

@Module({
    imports: [SettlementModule, VerificationModule, MarketModule],
    controllers: [CheckoutController],
    providers: [
        QuotesService,
        BatchQuotesService,
        MainnetQuotesService,
        DevnetQuotesService,
        PaymentsService,
        SignedPayments,
        StatusService,
        FundingService,
        MainnetFundingService,
        BatchFundingService,
    ],
    // Blink and Solana Pay requests wrap the same quote engine (brief §4, QuoteService seam);
    // devnet dust plans prepare their legs as the devnet batch does.
    exports: [QuotesService, DevnetQuotesService, BatchFundingService],
})
export class CheckoutModule {}
