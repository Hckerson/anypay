import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import {
    PAY_ERROR_MESSAGES,
    PAY_ERROR_STATUS,
    PayErrorCode,
} from '../../../common/enums/pay';
import {
    CreateQuoteDto,
    PaymentResponseDto,
    QuoteResponseDto,
    StatusResponseDto,
    SubmitPaymentDto,
} from './dto';
import { PaymentsService } from './payments.service';
import { QuotesService } from './quotes.service';
import { StatusService } from './status.service';

const errorResponse = (code: PayErrorCode) =>
    ApiResponse({
        status: PAY_ERROR_STATUS[code],
        description: PAY_ERROR_MESSAGES[code],
    });

@ApiTags('checkout')
@ApiParam({ name: 'id', format: 'uuid' })
@Controller('pay/:id')
export class CheckoutController {
    constructor(
        private readonly quotesService: QuotesService,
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
    @errorResponse(PayErrorCode.INVOICE_NOT_PAYABLE)
    @errorResponse(PayErrorCode.INSUFFICIENT_BALANCE)
    @errorResponse(PayErrorCode.PRICE_UNAVAILABLE)
    quote(@Param('id', uuidPipe) id: string, @Body() dto: CreateQuoteDto) {
        return this.quotesService.create(id, dto);
    }

    @Post('payments')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary:
            'Broadcast a signed quote transaction; resubmitting a quote returns its payment',
    })
    @ApiEnvelope(PaymentResponseDto)
    @errorResponse(PayErrorCode.QUOTE_EXPIRED)
    @errorResponse(PayErrorCode.VALIDATION)
    submit(@Param('id', uuidPipe) id: string, @Body() dto: SubmitPaymentDto) {
        return this.paymentsService.submit(id, dto);
    }

    @Get('status')
    @ApiOperation({ summary: 'Invoice status, remaining amount and payments' })
    @ApiEnvelope(StatusResponseDto)
    @errorResponse(PayErrorCode.NOT_FOUND)
    status(@Param('id', uuidPipe) id: string) {
        return this.statusService.status(id);
    }
}
