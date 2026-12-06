import {
    Controller,
    HttpCode,
    HttpStatus,
    Post,
    UseGuards,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { CronSecretGuard } from '../../../common/security';
import { VerifierService } from '../verification/verifier.service';

/** Vercel Schedules safety net for the verifier (backend/vercel.json `verify-sweep`). */
@ApiExcludeController()
@Controller('internal')
export class SweepController {
    constructor(private readonly verifier: VerifierService) {}

    @Post('verify-sweep')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(CronSecretGuard)
    async sweep(): Promise<void> {
        await this.verifier.verifyPending();
    }
}
