import { Module } from '@nestjs/common';
import { SettlementModule } from '../settlement/settlement.module';
import { IntentSettlerService } from './intent-settler.service';
import { PaymentInspectorService } from './payment-inspector.service';
import { VerifierService } from './verifier.service';

@Module({
    imports: [SettlementModule],
    providers: [VerifierService, PaymentInspectorService, IntentSettlerService],
    exports: [VerifierService],
})
export class VerificationModule {}
