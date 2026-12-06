import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import {
    PAY_ERROR_MESSAGES,
    PAY_ERROR_STATUS,
    PayErrorCode,
} from '../../../common/enums/pay';
import { ShareLinksResponseDto } from './dto';
import { ActionsService } from './actions.service';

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
    @ApiResponse({
        status: PAY_ERROR_STATUS[PayErrorCode.NOT_FOUND],
        description: PAY_ERROR_MESSAGES[PayErrorCode.NOT_FOUND],
    })
    links(@Param('id', uuidPipe) id: string) {
        return this.actionsService.links(id);
    }
}
