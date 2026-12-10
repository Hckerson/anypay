import {
    Body,
    Controller,
    Get,
    Header,
    HttpCode,
    HttpStatus,
    Param,
    Post,
    Query,
    Res,
} from '@nestjs/common';
import {
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiTags,
} from '@nestjs/swagger';
import { type ActionGetResponse, type ActionsJson } from '@solana/actions';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { RawResponse } from '../../../common/decorators/raw-response.decorator';
import { ApiErrors } from '../../../common/decorators/api-errors.decorator';
import { uuidPipe } from '../../../common/pipes/uuid.pipe';
import {
    ACTION_ICON_CACHE_CONTROL,
    ACTION_ICON_PATH,
    ACTION_ICON_SVG,
    ACTION_PAY_PATH,
    ACTIONS_JSON_PATH,
    SOLANA_PAY_PATH,
    SVG_CONTENT_TYPE,
} from '../../../common/enums/actions';
import { ActionMintQueryDto, ActionPostDto } from './dto';
import { type ActionTransaction, ActionsService } from './actions.service';
import {
    POST_THROTTLE,
    QUOTE_ERRORS,
    READ_ERRORS,
    send,
} from './action-routes';

/**
 * Raw (unenveloped) Solana Actions and Solana Pay endpoints, open to any origin: their
 * shapes are fixed by those external specs, so they never take the API envelope.
 */
@ApiTags('actions')
@RawResponse()
@Controller()
export class ActionsController {
    constructor(private readonly actionsService: ActionsService) {}

    @Get(ACTIONS_JSON_PATH)
    @ApiOperation({ summary: 'Blink path rules, served at the domain root' })
    @ApiOkResponse({ description: 'Solana Actions actions.json' })
    actionsJson(): ActionsJson {
        return this.actionsService.actionsJson();
    }

    @Get(ACTION_ICON_PATH)
    @Header('Content-Type', SVG_CONTENT_TYPE)
    @Header('Cache-Control', ACTION_ICON_CACHE_CONTROL)
    @ApiOperation({ summary: 'AnyPay icon shown by Blink clients and wallets' })
    @ApiOkResponse({ description: 'SVG image' })
    icon(): string {
        return ACTION_ICON_SVG;
    }

    @Get(`${ACTION_PAY_PATH}/:id`)
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOperation({
        summary: 'Blink metadata for an invoice (Solana Action GET)',
    })
    @ApiOkResponse({ description: 'Solana Actions ActionGetResponse' })
    @ApiErrors(...READ_ERRORS)
    async metadata(
        @Param('id', uuidPipe) id: string,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ActionGetResponse> {
        return send(res, await this.actionsService.metadata(id));
    }

    @Post(`${ACTION_PAY_PATH}/:id`)
    @HttpCode(HttpStatus.OK)
    @Throttle(POST_THROTTLE)
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOperation({
        summary:
            'Unsigned payment transaction for a Blink (Solana Action POST)',
    })
    @ApiOkResponse({ description: 'Solana Actions ActionPostResponse' })
    @ApiErrors(...QUOTE_ERRORS)
    async pay(
        @Param('id', uuidPipe) id: string,
        @Query() query: ActionMintQueryDto,
        @Body() dto: ActionPostDto,
        @Res({ passthrough: true }) res: Response,
    ): Promise<ActionTransaction> {
        return send(
            res,
            await this.actionsService.transaction(id, dto.account, query.mint),
        );
    }

    @Get(`${SOLANA_PAY_PATH}/:id`)
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOperation({ summary: 'Solana Pay transaction request: label and icon' })
    @ApiOkResponse({ description: '{ label, icon }' })
    @ApiErrors(...READ_ERRORS)
    solanaPayLabel(
        @Param('id', uuidPipe) id: string,
    ): Promise<{ label: string; icon: string }> {
        return this.actionsService.solanaPayLabel(id);
    }

    @Post(`${SOLANA_PAY_PATH}/:id`)
    @HttpCode(HttpStatus.OK)
    @Throttle(POST_THROTTLE)
    @ApiParam({ name: 'id', format: 'uuid' })
    @ApiOperation({
        summary: 'Solana Pay transaction request: the unsigned transaction',
    })
    @ApiOkResponse({ description: '{ transaction, message }' })
    @ApiErrors(...QUOTE_ERRORS)
    async solanaPay(
        @Param('id', uuidPipe) id: string,
        @Query() query: ActionMintQueryDto,
        @Body() dto: ActionPostDto,
    ): Promise<{ transaction: string; message?: string }> {
        const { body } = await this.actionsService.transaction(
            id,
            dto.account,
            query.mint,
        );
        return { transaction: body.transaction, message: body.message };
    }
}
