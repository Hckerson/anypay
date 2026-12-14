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
import { ApiErrors } from '../../../common/decorators/api-errors.decorator';
import { THROTTLE_TTL_MS } from '../../../common/enums/cache';
import { PayErrorCode } from '../../../common/enums/pay';
import { PLAN_THROTTLE_LIMIT } from '../../../common/enums/plan';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import { PlanRequestDto, PlanResponseDto, PreviewPlanRequestDto } from './dto';
import { PlanEntryService } from './plan-entry.service';

const PLAN_ERRORS = [
    PayErrorCode.VALIDATION,
    PayErrorCode.PRICE_UNAVAILABLE,
    PayErrorCode.RPC_UNAVAILABLE,
    PayErrorCode.SPONSOR_UNAVAILABLE,
    PayErrorCode.RATE_LIMITED,
] as const;

@ApiTags('plan')
@Throttle({ default: { ttl: THROTTLE_TTL_MS, limit: PLAN_THROTTLE_LIMIT } })
@Controller()
export class PlanController {
    constructor(private readonly entry: PlanEntryService) {}

    @Post('pay/:id/plan')
    @HttpCode(HttpStatus.OK)
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOperation({
        summary:
            "Cover the invoice with up to 3 of the buyer's tokens, each leg built and simulated on mainnet; on devnet, devnet USDC and SOL (at most 2 legs), each leg built and funding-checked",
    })
    @ApiEnvelope(PlanResponseDto)
    @ApiErrors(
        ...PLAN_ERRORS,
        PayErrorCode.NOT_FOUND,
        PayErrorCode.INVOICE_NOT_PAYABLE,
    )
    plan(@Param('id', uuidPipe) id: string, @Body() dto: PlanRequestDto) {
        return this.entry.forInvoice(id, dto);
    }

    @Post('preview/plan')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary:
            'Read-only dust plan for any mainnet wallet and a bill in fiat; nothing is signed',
    })
    @ApiEnvelope(PlanResponseDto)
    @ApiErrors(...PLAN_ERRORS)
    preview(@Body() dto: PreviewPlanRequestDto) {
        return this.entry.preview(dto);
    }
}
