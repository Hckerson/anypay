import { HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { bootTestApp, type TestAppContext } from '../apitest';

const BLINK_ORIGIN = 'https://dial.to';

describe('Blink, Solana Pay and market routes (e2e)', () => {
    let ctx: TestAppContext;

    beforeAll(async () => {
        ctx = await bootTestApp({
            inMemory: true,
            env: {
                COINGECKO_API_KEY: undefined,
                PUBLIC_API_URL: 'https://api.test',
            },
        });
    });

    afterAll(async () => {
        await ctx?.close();
    });

    it('serves actions.json at the domain root, open to any origin', async () => {
        const res = await request(ctx.httpServer)
            .get('/actions.json')
            .set('Origin', BLINK_ORIGIN)
            .expect(HttpStatus.OK);
        expect(res.headers['access-control-allow-origin']).toBe('*');
        expect(res.body).toEqual({
            rules: [
                {
                    pathPattern: '/api/actions/pay/**',
                    apiPath: '/api/actions/pay/**',
                },
            ],
        });
        await request(ctx.httpServer)
            .get('/api/actions.json')
            .expect(HttpStatus.NOT_FOUND);
    });

    it('answers Blink preflights from any origin', async () => {
        const res = await request(ctx.httpServer)
            .options('/api/actions/pay/3f2b7c1e-0000-4000-8000-000000000001')
            .set('Origin', BLINK_ORIGIN)
            .set('Access-Control-Request-Method', 'POST')
            .expect(HttpStatus.NO_CONTENT);
        expect(res.headers['access-control-allow-origin']).toBe('*');
        expect(res.headers['access-control-allow-methods']).toContain('POST');
    });

    it('keeps the rest of the API on the frontend origin only', async () => {
        const res = await request(ctx.httpServer)
            .get('/api/health')
            .set('Origin', BLINK_ORIGIN);
        expect(res.headers['access-control-allow-origin']).toBe(
            'http://localhost:3000',
        );
    });

    it('serves the Blink icon as SVG', async () => {
        const res = await request(ctx.httpServer)
            .get('/api/actions/icon.svg')
            .expect(HttpStatus.OK);
        expect(res.headers['content-type']).toContain('image/svg+xml');
    });

    it('refuses FX without CoinGecko instead of inventing a rate (BR-8)', async () => {
        const res = await request(ctx.httpServer).get('/api/fx').expect(503);
        expect((res.body as { message: string }).message).toBe(
            'A price for this token is not available right now',
        );
    });

    it('validates preview addresses', async () => {
        await request(ctx.httpServer)
            .post('/api/preview/scan')
            .send({ address: 'not-a-key' })
            .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });
});
