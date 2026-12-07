import {
    type MiddlewareConsumer,
    Module,
    type NestModule,
} from '@nestjs/common';
import { CheckoutModule } from '../checkout/checkout.module';
import { actionVersionHeader } from './action-version.middleware';
import { ActionsController } from './actions.controller';
import { ActionsService } from './actions.service';
import { ShareController } from './share.controller';
import { WalletRequestService } from './wallet-request.service';

@Module({
    imports: [CheckoutModule],
    controllers: [ActionsController, ShareController],
    providers: [ActionsService, WalletRequestService],
})
export class ActionsModule implements NestModule {
    configure(consumer: MiddlewareConsumer): void {
        consumer.apply(actionVersionHeader).forRoutes(ActionsController);
    }
}
