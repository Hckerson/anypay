import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthResponseDto } from './dto';
import { HealthStatus } from '../../../common/enums/health';
import { Network } from '../../../../generated/prisma/enums';

@Injectable()
export class HealthService {
    constructor(private readonly config: ConfigService) {}

    check(): HealthResponseDto {
        const liveEnabled = this.config.getOrThrow<boolean>('LIVE_ENABLED');
        return {
            status: HealthStatus.OK,
            network: liveEnabled ? Network.MAINNET : Network.DEVNET,
            liveEnabled,
        };
    }
}
