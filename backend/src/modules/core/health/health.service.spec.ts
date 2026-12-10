import type { ConfigService } from '@nestjs/config';
import { Network } from '../../../../generated/prisma/enums';
import { HealthStatus } from '../../../common/enums/health';
import { HealthService } from './health.service';

const serviceWith = (liveEnabled: boolean) =>
    new HealthService({
        getOrThrow: () => liveEnabled,
    } as unknown as ConfigService);

describe('HealthService.check', () => {
    it('reports mainnet as the network when live payments are on', () => {
        expect(serviceWith(true).check()).toEqual({
            status: HealthStatus.OK,
            network: Network.MAINNET,
            liveEnabled: true,
        });
    });

    it('reports devnet when live payments are off', () => {
        expect(serviceWith(false).check()).toMatchObject({
            network: Network.DEVNET,
            liveEnabled: false,
        });
    });
});
