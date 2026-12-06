import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import {
    PAY_ERROR_MESSAGES,
    PAY_ERROR_STATUS,
    PayErrorCode,
} from '../../../common/enums/pay';
import {
    TokenCostQueryDto,
    TokenCostResponseDto,
    TokenSafetyResponseDto,
} from './dto';
import { TokensService } from './tokens.service';

const errorResponse = (code: PayErrorCode) =>
    ApiResponse({
        status: PAY_ERROR_STATUS[code],
        description: PAY_ERROR_MESSAGES[code],
    });

@ApiTags('tokens')
@ApiParam({ name: 'mint', description: 'Base58 token mint' })
@Controller('tokens/:mint')
export class TokensController {
    constructor(private readonly tokensService: TokensService) {}

    @Get('safety')
    @ApiOperation({
        summary: 'Safety level and the plain-English reasons for one token',
    })
    @ApiEnvelope(TokenSafetyResponseDto)
    @errorResponse(PayErrorCode.VALIDATION)
    safety(@Param('mint') mint: string) {
        return this.tokensService.safetyOf(mint);
    }

    @Get('cost')
    @ApiOperation({
        summary: 'Routed cost of paying the rest of an invoice with this token',
    })
    @ApiEnvelope(TokenCostResponseDto)
    @errorResponse(PayErrorCode.NOT_FOUND)
    @errorResponse(PayErrorCode.PRICE_UNAVAILABLE)
    @errorResponse(PayErrorCode.ROUTE_UNAVAILABLE)
    cost(@Param('mint') mint: string, @Query() query: TokenCostQueryDto) {
        return this.tokensService.costOf(mint, query);
    }
}
