import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import {
    PAY_ERROR_MESSAGES,
    PAY_ERROR_STATUS,
    PayErrorCode,
} from '../../../common/enums/pay';
import { FxResponseDto } from './dto';
import { FxService } from './fx.service';

@ApiTags('market')
@Controller('fx')
export class FxController {
    constructor(private readonly fxService: FxService) {}

    @Get()
    @ApiOperation({
        summary:
            'Live fiat per USDC (CoinGecko) and invoice limits per currency',
    })
    @ApiEnvelope(FxResponseDto)
    @ApiResponse({
        status: PAY_ERROR_STATUS[PayErrorCode.PRICE_UNAVAILABLE],
        description: PAY_ERROR_MESSAGES[PayErrorCode.PRICE_UNAVAILABLE],
    })
    table() {
        return this.fxService.table();
    }
}
