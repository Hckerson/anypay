import { createHash, timingSafeEqual } from 'node:crypto';
import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { BEARER_PREFIX } from '../enums/auth';

const digest = (value: string): Buffer =>
    createHash('sha256').update(value).digest();

/**
 * Admits only Vercel Schedules path runs: `Authorization: Bearer <CRON_SECRET>`.
 * Fails closed when CRON_SECRET is unset. Digests make the compare constant-time
 * whatever the presented length.
 */
@Injectable()
export class CronSecretGuard implements CanActivate {
    constructor(private readonly config: ConfigService) {}

    canActivate(context: ExecutionContext): boolean {
        const secret = this.config.get<string>('CRON_SECRET');
        const header = context.switchToHttp().getRequest<Request>()
            .headers.authorization;

        if (
            !secret ||
            !header ||
            !timingSafeEqual(
                digest(header),
                digest(`${BEARER_PREFIX}${secret}`),
            )
        ) {
            throw new UnauthorizedException();
        }
        return true;
    }
}
