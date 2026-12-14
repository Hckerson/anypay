import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import { THROTTLE_TTL_MS } from '../../../common/enums/cache';
import {
    PREVIEW_THROTTLE_LIMIT,
    SCAN_THROTTLE_LIMIT,
} from '../../../common/enums/market';
import { PayErrorCode } from '../../../common/enums/pay';
import { ApiErrors } from '../../../common/decorators/api-errors.decorator';
import {
    ActivityRequestDto,
    PreviewRequestDto,
    PreviewResponseDto,
    ScanRequestDto,
    ScanResponseDto,
    WalletActivityResponseDto,
} from './dto';
import { WalletActivityService } from './activity.service';
import { PreviewService } from './preview.service';
import { ScanService } from './scan.service';

@ApiTags('scan')
@Controller()
export class ScanController {
    constructor(
        private readonly scanService: ScanService,
        private readonly previewService: PreviewService,
        private readonly activityService: WalletActivityService,
    ) {}

    @Post('pay/:id/scan')
    @HttpCode(HttpStatus.OK)
    @Throttle({
        default: { ttl: THROTTLE_TTL_MS, limit: SCAN_THROTTLE_LIMIT },
    })
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOperation({
        summary:
            "Rank the buyer's tokens that can pay the invoice, with safety and routed cost",
    })
    @ApiEnvelope(ScanResponseDto)
    @ApiErrors(
        PayErrorCode.VALIDATION,
        PayErrorCode.NOT_FOUND,
        PayErrorCode.INVOICE_NOT_PAYABLE,
        PayErrorCode.PRICE_UNAVAILABLE,
        PayErrorCode.RPC_UNAVAILABLE,
        PayErrorCode.RATE_LIMITED,
    )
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
    @ApiErrors(
        PayErrorCode.VALIDATION,
        PayErrorCode.PRICE_UNAVAILABLE,
        PayErrorCode.RATE_LIMITED,
    )
    preview(@Body() dto: PreviewRequestDto) {
        return this.previewService.scan(dto);
    }

    @Post('preview/activity')
    @HttpCode(HttpStatus.OK)
    @Throttle({
        default: { ttl: THROTTLE_TTL_MS, limit: PREVIEW_THROTTLE_LIMIT },
    })
    @ApiOperation({
        summary:
            "Read-only: any mainnet wallet's most recent transactions and its own balance changes",
    })
    @ApiEnvelope(WalletActivityResponseDto)
    @ApiErrors(
        PayErrorCode.VALIDATION,
        PayErrorCode.RPC_UNAVAILABLE,
        PayErrorCode.RATE_LIMITED,
    )
    activity(@Body() dto: ActivityRequestDto) {
        return this.activityService.recent(dto);
    }
}
