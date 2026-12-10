import { Module } from '@nestjs/common';
import { VerificationModule } from '../verification/verification.module';
import { SweepController } from './sweep.controller';

@Module({
    imports: [VerificationModule],
    controllers: [SweepController],
})
export class SweepModule {}
