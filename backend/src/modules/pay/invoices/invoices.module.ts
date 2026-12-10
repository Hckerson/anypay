import { Module } from '@nestjs/common';
import { InvoicesController } from './invoices.controller';
import { InvoicesService } from './invoices.service';
import { MarketModule } from '../market/market.module';

@Module({
    imports: [MarketModule],
    controllers: [InvoicesController],
    providers: [InvoicesService],
})
export class InvoicesModule {}
