import { ApiProperty } from '@nestjs/swagger';
import { HealthStatus } from '../../../../common/enums/health';
import { Network } from '../../../../../generated/prisma/enums';

export class HealthResponseDto {
    @ApiProperty({ enum: HealthStatus })
    status: HealthStatus;

    @ApiProperty({
        enum: Network,
        description: 'MAINNET when live payments are on, otherwise DEVNET',
    })
    network: Network;

    @ApiProperty({ description: 'Whether mainnet invoices can be created' })
    liveEnabled: boolean;
}
