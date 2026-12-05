import { Module } from '@nestjs/common';
import { InvoicesController } from './invoices.controller';
import { InvoicesService } from './invoices.service';

// MARKET_SERVICE is provided by cage4d's market module; import it here once it lands.
@Module({
    controllers: [InvoicesController],
    providers: [InvoicesService],
})
export class InvoicesModule {}
