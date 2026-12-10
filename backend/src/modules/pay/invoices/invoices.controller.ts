import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { ApiErrors } from '../../../common/decorators/api-errors.decorator';
import { IdempotencyKey } from '../../../common/decorators/idempotency-key.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import {
    IDEMPOTENCY_KEY_HEADER,
    PayErrorCode,
} from '../../../common/enums/pay';
import {
    CreateInvoiceDto,
    InvoiceLimitsResponseDto,
    InvoiceResponseDto,
} from './dto';
import { InvoicesService } from './invoices.service';

@ApiTags('invoices')
@Controller()
export class InvoicesController {
    constructor(private readonly invoicesService: InvoicesService) {}

    @Post('invoices')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary:
            'Create an invoice; a repeated Idempotency-Key returns the original',
    })
    @ApiHeader({
        name: IDEMPOTENCY_KEY_HEADER,
        required: true,
        schema: { type: 'string', format: 'uuid' },
    })
    @ApiEnvelope(InvoiceResponseDto)
    @ApiErrors(
        PayErrorCode.VALIDATION,
        PayErrorCode.PRICE_UNAVAILABLE,
        PayErrorCode.RATE_LIMITED,
    )
    create(
        @IdempotencyKey() idempotencyKey: string,
        @Body() dto: CreateInvoiceDto,
    ) {
        return this.invoicesService.create(idempotencyKey, dto);
    }

    @Get('invoices/limits')
    @ApiOperation({ summary: 'Smallest and largest invoice per currency' })
    @ApiEnvelope(InvoiceLimitsResponseDto)
    limits() {
        return this.invoicesService.limits();
    }

    @Get('pay/:id')
    @ApiOperation({ summary: 'Public invoice projection for checkout' })
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiEnvelope(InvoiceResponseDto)
    @ApiErrors(PayErrorCode.NOT_FOUND)
    findPublic(@Param('id', uuidPipe) id: string) {
        return this.invoicesService.findPublic(id);
    }
}
