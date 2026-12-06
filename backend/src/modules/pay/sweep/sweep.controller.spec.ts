import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { CronSecretGuard } from '../../../common/security';
import { VerifierService } from '../verification/verifier.service';
import { SweepController } from './sweep.controller';

const SECRET = 'a-random-cron-secret-0123456789';
const PATH = '/internal/verify-sweep';

const boot = async (env: Record<string, string>) => {
    const verifyPending = jest.fn().mockResolvedValue(undefined);
    const moduleRef = await Test.createTestingModule({
        controllers: [SweepController],
        providers: [
            CronSecretGuard,
            { provide: VerifierService, useValue: { verifyPending } },
            { provide: ConfigService, useValue: new ConfigService(env) },
        ],
    }).compile();
    const app: INestApplication<App> = moduleRef.createNestApplication();
    await app.init();
    return { app, verifyPending };
};

describe('POST /internal/verify-sweep', () => {
    let app: INestApplication<App>;
    let verifyPending: jest.Mock;

    beforeAll(async () => {
        ({ app, verifyPending } = await boot({ CRON_SECRET: SECRET }));
    });

    afterAll(() => app.close());

    beforeEach(() => verifyPending.mockClear());

    it('runs the sweep once for the Vercel Schedules bearer secret', async () => {
        await request(app.getHttpServer())
            .post(PATH)
            .set('Authorization', `Bearer ${SECRET}`)
            .expect(204);

        expect(verifyPending).toHaveBeenCalledTimes(1);
    });

    it.each([
        ['no Authorization header', undefined],
        [
            'a wrong secret of the same length',
            `Bearer ${'x'.repeat(SECRET.length)}`,
        ],
        ['a wrong-length secret', 'Bearer short'],
        ['the bare secret without Bearer', SECRET],
    ])('answers 401 and never sweeps with %s', async (_label, header) => {
        const req = request(app.getHttpServer()).post(PATH);
        if (header) void req.set('Authorization', header);

        await req.expect(401);

        expect(verifyPending).not.toHaveBeenCalled();
    });

    it('fails closed when CRON_SECRET is unset', async () => {
        const unset = await boot({});
        try {
            await request(unset.app.getHttpServer())
                .post(PATH)
                .set('Authorization', 'Bearer undefined')
                .expect(401);
            expect(unset.verifyPending).not.toHaveBeenCalled();
        } finally {
            await unset.app.close();
        }
    });
});
