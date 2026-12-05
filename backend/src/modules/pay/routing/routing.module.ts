import { Module } from '@nestjs/common';
import { JupiterClient } from './jupiter.client';
import { RoutingService } from './routing.service';

@Module({
    providers: [JupiterClient, RoutingService],
    exports: [RoutingService],
})
export class RoutingModule {}
