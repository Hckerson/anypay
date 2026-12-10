import { UserRepo } from './user.repo';
import { InvoiceRepo } from './invoice.repo';
import { QuoteRepo } from './quote.repo';
import { PaymentRepo } from './payment.repo';
import { ReceiptRepo } from './receipt.repo';
import { Global, Module } from '@nestjs/common';

const repos = [UserRepo, InvoiceRepo, QuoteRepo, PaymentRepo, ReceiptRepo];

@Global()
@Module({
    providers: repos,
    exports: repos,
})
export class RepoModule {}
