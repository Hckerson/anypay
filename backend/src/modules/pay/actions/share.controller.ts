import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import { ApiErrors } from '../../../common/decorators/api-errors.decorator';
import { PayErrorCode } from '../../../common/enums/pay';
import { ShareLinksResponseDto } from './dto';
import { ActionsService } from './actions.service';

/** Enveloped like the rest of our API: the frontend calls it, not a Blink client or wallet. */
@ApiTags('actions')
@Controller('pay/:id/links')
export class ShareController {
    constructor(private readonly actionsService: ActionsService) {}

    @Get()
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOperation({
        summary: 'Blink and Solana Pay QR links for sharing an invoice',
    })
    @ApiEnvelope(ShareLinksResponseDto)
    @ApiErrors(PayErrorCode.NOT_FOUND, PayErrorCode.VALIDATION)
    links(@Param('id', uuidPipe) id: string) {
        return this.actionsService.links(id);
    }
}
