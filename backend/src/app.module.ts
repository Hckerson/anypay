import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ClientIpThrottlerGuard } from './common/guards/client-ip-throttler.guard';
import { AuthModule } from './modules/core/auth/auth.module';
import { UsersModule } from './modules/core/users/users.module';
import { StatsModule } from './modules/core/stats/stats.module';
import { NotificationsModule } from './modules/core/notifications/notifications.module';
import { HealthModule } from './modules/core/health/health.module';
import { InvoicesModule } from './modules/pay/invoices/invoices.module';
import { RoutingModule } from './modules/pay/routing/routing.module';
import { RpcModule } from './modules/pay/rpc/rpc.module';
import { SweepModule } from './modules/pay/sweep/sweep.module';
import { CheckoutModule } from './modules/pay/checkout/checkout.module';
import { ReceiptsModule } from './modules/pay/receipts/receipts.module';
import { MarketModule } from './modules/pay/market/market.module';
import { ScanModule } from './modules/pay/scan/scan.module';
import { PlanModule } from './modules/pay/plan/plan.module';
import { ActionsModule } from './modules/pay/actions/actions.module';
import { RepoModule } from './common/repos/repo.module';
import { PrismaModule } from './common/database/prisma.module';
import { ObservabilityModule } from './common/observability/observability.module';
import { CacheModule } from './common/cache/cache.module';
import { RedisThrottlerStorage } from './common/cache/throttler.storage';
import { THROTTLE_TTL_MS } from './common/enums/cache';
import { validateEnv } from './common/config/env.validation';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            ignoreEnvFile: process.env.NODE_ENV === 'test',
            validate: validateEnv,
        }),
        PrismaModule,
        ObservabilityModule,
        CacheModule,
        ThrottlerModule.forRootAsync({
            inject: [ConfigService, RedisThrottlerStorage],
            useFactory: (
                config: ConfigService,
                storage: RedisThrottlerStorage,
            ) => ({
                throttlers: [
                    {
                        name: 'default',
                        ttl: THROTTLE_TTL_MS,
                        limit: config.getOrThrow<number>('THROTTLE_LIMIT'),
                    },
                ],
                storage,
            }),
        }),
        RepoModule,
        AuthModule,
        UsersModule,
        HealthModule,
        StatsModule,
        NotificationsModule,
        InvoicesModule,
        RoutingModule,
        RpcModule,
        SweepModule,
        CheckoutModule,
        ReceiptsModule,
        MarketModule,
        ScanModule,
        PlanModule,
        ActionsModule,
    ],
    providers: [{ provide: APP_GUARD, useClass: ClientIpThrottlerGuard }],
})
export class AppModule {}
