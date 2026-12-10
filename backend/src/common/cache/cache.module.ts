import { Global, Module } from '@nestjs/common';
import { CacheService } from './cache.service';
import { CounterStore } from './counter-store';
import { RedisThrottlerStorage } from './throttler.storage';

@Global()
@Module({
    providers: [CacheService, CounterStore, RedisThrottlerStorage],
    exports: [CacheService, CounterStore, RedisThrottlerStorage],
})
export class CacheModule {}
