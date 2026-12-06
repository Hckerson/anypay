import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
} from '@nestjs/common';
import {
    ApiHeader,
    ApiOperation,
    ApiParam,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { IdempotencyKey } from '../../../common/decorators/idempotency-key.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import {
    IDEMPOTENCY_KEY_HEADER,
    PAY_ERROR_MESSAGES,
    PayErrorCode,
} from '../../../common/enums/pay';
import { CreateInvoiceDto, InvoiceResponseDto } from './dto';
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
    @ApiResponse({
        status: 422,
        description: PAY_ERROR_MESSAGES[PayErrorCode.VALIDATION],
    })
    @ApiResponse({
        status: 503,
        description: PAY_ERROR_MESSAGES[PayErrorCode.PRICE_UNAVAILABLE],
    })
    create(
        @IdempotencyKey() idempotencyKey: string,
        @Body() dto: CreateInvoiceDto,
    ) {
        return this.invoicesService.create(idempotencyKey, dto);
    }

    @Get('pay/:id')
    @ApiOperation({ summary: 'Public invoice projection for checkout' })
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiEnvelope(InvoiceResponseDto)
    @ApiResponse({
        status: 404,
        description: PAY_ERROR_MESSAGES[PayErrorCode.NOT_FOUND],
    })
    findPublic(@Param('id', uuidPipe) id: string) {
        return this.invoicesService.findPublic(id);
    }
}
