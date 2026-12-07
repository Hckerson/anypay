import { Injectable } from '@nestjs/common';
import {
    DEFAULT_IPV6_SUBNET_PREFIX,
    ThrottlerGuard,
    normalizeIp,
} from '@nestjs/throttler';
import type { Request } from 'express';
import { VERCEL_CLIENT_IP_HEADERS } from '../enums/cache';

/** The caller's IP as Vercel's edge reports it; the first entry of a forwarded list. */
export const clientIp = (req: Request, onVercel: boolean): string => {
    if (onVercel) {
        for (const name of VERCEL_CLIENT_IP_HEADERS) {
            const value = req.headers[name];
            const first = (Array.isArray(value) ? value[0] : value)
                ?.split(',')[0]
                .trim();
            if (first) return first;
        }
    }
    return req.ip ?? '';
};

/**
 * Throttles per client, not per proxy: on Vercel every request reaches the app from
 * Vercel's edge, so req.ip would put all callers in one bucket. Off Vercel those headers
 * are caller-supplied and spoofable, so only req.ip counts.
 */
@Injectable()
export class ClientIpThrottlerGuard extends ThrottlerGuard {
    protected override getTracker(req: Request): Promise<string> {
        const ip = clientIp(req, Boolean(process.env.VERCEL));
        return Promise.resolve(normalizeIp(ip, DEFAULT_IPV6_SUBNET_PREFIX));
    }
}
