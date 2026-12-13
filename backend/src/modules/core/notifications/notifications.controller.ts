import {
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Post,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import {
    CurrentUser,
    JwtAuthGuard,
    type AuthUser,
} from '../../../common/security';
import { NotificationFeedResponseDto } from './dto';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) {}

    @Get()
    @ApiOperation({
        summary: 'Recent events for the signed-in user, newest first',
    })
    @ApiEnvelope(NotificationFeedResponseDto)
    feed(@CurrentUser() user: AuthUser) {
        return this.notificationsService.feed(user);
    }

    @Post('seen')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Mark every current notification as seen' })
    @ApiEnvelope(NotificationFeedResponseDto)
    markSeen(@CurrentUser() user: AuthUser) {
        return this.notificationsService.markSeen(user);
    }
}
