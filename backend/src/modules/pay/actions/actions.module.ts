import { Module } from '@nestjs/common';
import { CheckoutModule } from '../checkout/checkout.module';
import { ActionsController } from './actions.controller';
import { ActionsService } from './actions.service';
import { ShareController } from './share.controller';
import { WalletRequestService } from './wallet-request.service';

@Module({
    imports: [CheckoutModule],
    controllers: [ActionsController, ShareController],
    providers: [ActionsService, WalletRequestService],
})
export class ActionsModule {}
