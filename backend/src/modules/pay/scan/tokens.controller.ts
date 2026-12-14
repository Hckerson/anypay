import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { THROTTLE_TTL_MS } from '../../../common/enums/cache';
import { TOKEN_DETAIL_THROTTLE_LIMIT } from '../../../common/enums/market';
import { PayErrorCode } from '../../../common/enums/pay';
import { ApiErrors } from '../../../common/decorators/api-errors.decorator';
import {
    TokenCostQueryDto,
    TokenCostResponseDto,
    TokenHistoryQueryDto,
    TokenHistoryResponseDto,
    TokenSafetyResponseDto,
} from './dto';
import { HistoryService } from './history.service';
import { TokensService } from './tokens.service';

@ApiTags('tokens')
@Throttle({
    default: { ttl: THROTTLE_TTL_MS, limit: TOKEN_DETAIL_THROTTLE_LIMIT },
})
@ApiParam({ name: 'mint', description: 'Base58 token mint' })
@Controller('tokens/:mint')
export class TokensController {
    constructor(
        private readonly tokensService: TokensService,
        private readonly historyService: HistoryService,
    ) {}

    @Get('safety')
    @ApiOperation({
        summary: 'Safety level and the plain-English reasons for one token',
    })
    @ApiEnvelope(TokenSafetyResponseDto)
    @ApiErrors(PayErrorCode.VALIDATION, PayErrorCode.RATE_LIMITED)
    safety(@Param('mint') mint: string) {
        return this.tokensService.safetyOf(mint);
    }

    @Get('cost')
    @ApiOperation({
        summary: 'Routed cost of paying the rest of an invoice with this token',
    })
    @ApiEnvelope(TokenCostResponseDto)
    @ApiErrors(
        PayErrorCode.VALIDATION,
        PayErrorCode.NOT_FOUND,
        PayErrorCode.INVOICE_NOT_PAYABLE,
        PayErrorCode.PRICE_UNAVAILABLE,
        PayErrorCode.ROUTE_UNAVAILABLE,
        PayErrorCode.ROUTING_UNAVAILABLE,
        PayErrorCode.RPC_UNAVAILABLE,
        PayErrorCode.RATE_LIMITED,
    )
    cost(@Param('mint') mint: string, @Query() query: TokenCostQueryDto) {
        return this.tokensService.costOf(mint, query);
    }

    @Get('history')
    @ApiOperation({
        summary:
            "One token's USD price candles for a range, with its live price and 24 h move",
    })
    @ApiEnvelope(TokenHistoryResponseDto)
    @ApiErrors(
        PayErrorCode.VALIDATION,
        PayErrorCode.PRICE_UNAVAILABLE,
        PayErrorCode.RATE_LIMITED,
    )
    history(@Param('mint') mint: string, @Query() query: TokenHistoryQueryDto) {
        return this.historyService.historyOf(mint, query.range);
    }
}
