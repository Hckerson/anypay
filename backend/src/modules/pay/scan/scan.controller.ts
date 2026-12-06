import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import { THROTTLE_TTL_MS } from '../../../common/enums/cache';
import { PREVIEW_THROTTLE_LIMIT } from '../../../common/enums/market';
import {
    PAY_ERROR_MESSAGES,
    PAY_ERROR_STATUS,
    PayErrorCode,
} from '../../../common/enums/pay';
import {
    PreviewRequestDto,
    PreviewResponseDto,
    ScanRequestDto,
    ScanResponseDto,
} from './dto';
import { PreviewService } from './preview.service';
import { ScanService } from './scan.service';

const errorResponse = (code: PayErrorCode) =>
    ApiResponse({
        status: PAY_ERROR_STATUS[code],
        description: PAY_ERROR_MESSAGES[code],
    });

@ApiTags('scan')
@Controller()
export class ScanController {
    constructor(
        private readonly scanService: ScanService,
        private readonly previewService: PreviewService,
    ) {}

    @Post('pay/:id/scan')
    @HttpCode(HttpStatus.OK)
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOperation({
        summary:
            "Rank the buyer's tokens that can pay the invoice, with safety and routed cost",
    })
    @ApiEnvelope(ScanResponseDto)
    @errorResponse(PayErrorCode.NOT_FOUND)
    @errorResponse(PayErrorCode.INVOICE_NOT_PAYABLE)
    @errorResponse(PayErrorCode.PRICE_UNAVAILABLE)
    @errorResponse(PayErrorCode.RATE_LIMITED)
    scan(@Param('id', uuidPipe) id: string, @Body() dto: ScanRequestDto) {
        return this.scanService.scan(id, dto);
    }

    @Post('preview/scan')
    @HttpCode(HttpStatus.OK)
    @Throttle({
        default: { ttl: THROTTLE_TTL_MS, limit: PREVIEW_THROTTLE_LIMIT },
    })
    @ApiOperation({
        summary:
            'Read-only scan of any mainnet wallet, priced and badged by CoinGecko',
    })
    @ApiEnvelope(PreviewResponseDto)
    @errorResponse(PayErrorCode.VALIDATION)
    @errorResponse(PayErrorCode.PRICE_UNAVAILABLE)
    @errorResponse(PayErrorCode.RATE_LIMITED)
    preview(@Body() dto: PreviewRequestDto) {
        return this.previewService.scan(dto);
    }
}
