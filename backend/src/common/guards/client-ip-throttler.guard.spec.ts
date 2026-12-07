import type { Reflector } from '@nestjs/core';
import type {
    ThrottlerModuleOptions,
    ThrottlerStorage,
} from '@nestjs/throttler';
import type { Request } from 'express';
import { ClientIpThrottlerGuard, clientIp } from './client-ip-throttler.guard';

const req = (headers: Record<string, string | string[]>, ip = '10.0.0.1') =>
    ({ headers, ip }) as unknown as Request;

describe('clientIp', () => {
    it('on Vercel, takes the first address Vercel forwarded', () => {
        expect(
            clientIp(
                req({ 'x-vercel-forwarded-for': '203.0.113.7, 10.0.0.2' }),
                true,
            ),
        ).toBe('203.0.113.7');
    });

    it('on Vercel, falls back to x-real-ip, then to the socket address', () => {
        expect(clientIp(req({ 'x-real-ip': '198.51.100.4' }), true)).toBe(
            '198.51.100.4',
        );
        expect(clientIp(req({}), true)).toBe('10.0.0.1');
    });

    it('off Vercel, ignores the headers a caller could forge', () => {
        expect(
            clientIp(
                req({
                    'x-vercel-forwarded-for': '203.0.113.7',
                    'x-real-ip': '198.51.100.4',
                }),
                false,
            ),
        ).toBe('10.0.0.1');
    });
});

describe('ClientIpThrottlerGuard', () => {
    const vercel = process.env.VERCEL;
    afterEach(() => {
        if (vercel === undefined) delete process.env.VERCEL;
        else process.env.VERCEL = vercel;
    });

    it('tracks callers by their forwarded IP on Vercel', async () => {
        process.env.VERCEL = '1';
        const guard = new ClientIpThrottlerGuard(
            {} as ThrottlerModuleOptions,
            {} as ThrottlerStorage,
            {} as Reflector,
        );
        const tracker = (
            guard as unknown as { getTracker: (r: Request) => Promise<string> }
        ).getTracker(req({ 'x-vercel-forwarded-for': '203.0.113.7' }));
        await expect(tracker).resolves.toBe('203.0.113.7');
    });
});
