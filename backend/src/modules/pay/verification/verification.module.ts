import { Module } from '@nestjs/common';
import { SettlementModule } from '../settlement/settlement.module';
import { IntentSettlerService } from './intent-settler.service';
import { VerifierService } from './verifier.service';

@Module({
    imports: [SettlementModule],
    providers: [VerifierService, IntentSettlerService],
    exports: [VerifierService],
})
export class VerificationModule {}
