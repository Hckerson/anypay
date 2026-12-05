import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Param,
    ParseEnumPipe,
    Post,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RawResponse } from '../../../common/decorators/raw-response.decorator';
import {
    RPC_THROTTLE_LIMIT,
    THROTTLE_TTL_MS,
} from '../../../common/enums/cache';
import { Network } from '../../../../generated/prisma/enums';
import { RpcService } from './rpc.service';

@ApiTags('rpc')
@Throttle({ default: { ttl: THROTTLE_TTL_MS, limit: RPC_THROTTLE_LIMIT } })
@Controller('rpc')
export class RpcController {
    constructor(private readonly rpcService: RpcService) {}

    @Post(':network')
    @HttpCode(HttpStatus.OK)
    @RawResponse()
    @ApiOperation({
        summary: 'Allow-listed Solana JSON-RPC proxy for the wallet adapter',
    })
    @ApiOkResponse({
        description: 'Raw JSON-RPC response, not wrapped in the API envelope',
    })
    forward(
        @Param(
            'network',
            new ParseEnumPipe(Network, {
                errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
            }),
        )
        network: Network,
        @Body() body: unknown,
    ): Promise<unknown> {
        return this.rpcService.forward(network, body);
    }
}
