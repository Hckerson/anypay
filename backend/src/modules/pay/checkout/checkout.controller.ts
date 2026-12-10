import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import { ApiErrors } from '../../../common/decorators/api-errors.decorator';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    CreateQuoteBatchDto,
    CreateQuoteDto,
    PaymentResponseDto,
    QuoteBatchResponseDto,
    QuoteResponseDto,
    StatusResponseDto,
    SubmitPaymentDto,
} from './dto';
import { BatchQuotesService } from './batch-quotes.service';
import { PaymentsService } from './payments.service';
import { QuotesService } from './quotes.service';
import { StatusService } from './status.service';

@ApiTags('checkout')
@ApiParam({ name: 'id', format: 'uuid' })
@Controller('pay/:id')
export class CheckoutController {
    constructor(
        private readonly quotesService: QuotesService,
        private readonly batchQuotes: BatchQuotesService,
        private readonly paymentsService: PaymentsService,
        private readonly statusService: StatusService,
    ) {}

    @Post('quotes')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary:
            'Quote the remaining amount and build the unsigned transaction',
    })
    @ApiEnvelope(QuoteResponseDto)
    @ApiErrors(
        PayErrorCode.NOT_FOUND,
        PayErrorCode.VALIDATION,
        PayErrorCode.INVOICE_NOT_PAYABLE,
        PayErrorCode.INSUFFICIENT_BALANCE,
        PayErrorCode.AMOUNT_TOO_SMALL,
        PayErrorCode.SIMULATION_FAILED,
        PayErrorCode.PRICE_UNAVAILABLE,
        PayErrorCode.ROUTE_UNAVAILABLE,
        PayErrorCode.ROUTING_UNAVAILABLE,
        PayErrorCode.SPONSOR_UNAVAILABLE,
        PayErrorCode.RPC_UNAVAILABLE,
        PayErrorCode.RATE_LIMITED,
    )
    quote(@Param('id', uuidPipe) id: string, @Body() dto: CreateQuoteDto) {
        return this.quotesService.create(id, dto);
    }

    @Post('quotes/batch')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary:
            'Quote a dust plan: one unsigned transaction per leg, signed together and submitted one by one',
    })
    @ApiEnvelope(QuoteBatchResponseDto)
    @ApiErrors(
        PayErrorCode.NOT_FOUND,
        PayErrorCode.VALIDATION,
        PayErrorCode.INVOICE_NOT_PAYABLE,
        PayErrorCode.INSUFFICIENT_BALANCE,
        PayErrorCode.AMOUNT_TOO_SMALL,
        PayErrorCode.SIMULATION_FAILED,
        PayErrorCode.PRICE_UNAVAILABLE,
        PayErrorCode.ROUTE_UNAVAILABLE,
        PayErrorCode.ROUTING_UNAVAILABLE,
        PayErrorCode.SPONSOR_UNAVAILABLE,
        PayErrorCode.RPC_UNAVAILABLE,
        PayErrorCode.RATE_LIMITED,
    )
    quoteBatch(
        @Param('id', uuidPipe) id: string,
        @Body() dto: CreateQuoteBatchDto,
    ) {
        return this.batchQuotes.create(id, dto);
    }

    @Post('payments')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary:
            'Broadcast a signed quote transaction; resubmitting a quote returns its payment',
    })
    @ApiEnvelope(PaymentResponseDto)
    @ApiErrors(
        PayErrorCode.VALIDATION,
        PayErrorCode.INVOICE_NOT_PAYABLE,
        PayErrorCode.QUOTE_EXPIRED,
        PayErrorCode.INSUFFICIENT_BALANCE,
        PayErrorCode.SIMULATION_FAILED,
        PayErrorCode.RPC_UNAVAILABLE,
        PayErrorCode.RATE_LIMITED,
    )
    submit(@Param('id', uuidPipe) id: string, @Body() dto: SubmitPaymentDto) {
        return this.paymentsService.submit(id, dto);
    }

    @Get('status')
    @ApiOperation({ summary: 'Invoice status, remaining amount and payments' })
    @ApiEnvelope(StatusResponseDto)
    @ApiErrors(PayErrorCode.NOT_FOUND)
    status(@Param('id', uuidPipe) id: string) {
        return this.statusService.status(id);
    }
}
