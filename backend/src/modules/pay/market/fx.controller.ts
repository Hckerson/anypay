import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { ApiErrors } from '../../../common/decorators/api-errors.decorator';
import { PayErrorCode } from '../../../common/enums/pay';
import { FX_UNAVAILABLE_DESCRIPTION } from '../../../common/enums/market';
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
    @ApiErrors(
        {
            code: PayErrorCode.PRICE_UNAVAILABLE,
            description: FX_UNAVAILABLE_DESCRIPTION,
        },
        PayErrorCode.RATE_LIMITED,
    )
    table() {
        return this.fxService.table();
    }
}
