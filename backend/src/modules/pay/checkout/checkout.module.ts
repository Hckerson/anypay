import { Module } from '@nestjs/common';
import { SettlementModule } from '../settlement/settlement.module';
import { CheckoutController } from './checkout.controller';
import { PaymentsService } from './payments.service';
import { QuotesService } from './quotes.service';

// MARKET_SERVICE is provided by cage4d's market module; import it here once it lands.
@Module({
    imports: [SettlementModule],
    controllers: [CheckoutController],
    providers: [QuotesService, PaymentsService],
})
export class CheckoutModule {}
