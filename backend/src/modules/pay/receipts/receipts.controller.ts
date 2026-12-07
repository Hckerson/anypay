import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import { ApiErrors } from '../../../common/decorators/api-errors.decorator';
import { PayErrorCode } from '../../../common/enums/pay';
import { ReceiptResponseDto } from './dto';
import { ReceiptsService } from './receipts.service';

@ApiTags('receipts')
@Controller('receipts')
export class ReceiptsController {
    constructor(private readonly receiptsService: ReceiptsService) {}

    @Get(':id')
    @ApiOperation({
        summary:
            'Receipt for an intent; before PAID it carries the status only',
    })
    @ApiParam({ name: 'id', format: 'uuid', description: 'The intent id' })
    @ApiEnvelope(ReceiptResponseDto)
    @ApiErrors(PayErrorCode.NOT_FOUND)
    findOne(@Param('id', uuidPipe) id: string) {
        return this.receiptsService.findOne(id);
    }
}
