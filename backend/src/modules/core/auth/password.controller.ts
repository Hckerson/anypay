import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Post,
    UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import {
    AUTH_THROTTLE_LIMIT,
    THROTTLE_TTL_MS,
} from '../../../common/enums/cache';
import {
    NO_PASSWORD_SET,
    USER_NOT_FOUND,
    WRONG_CURRENT_PASSWORD,
} from '../../../common/enums/auth';
import {
    CurrentUser,
    JwtAuthGuard,
    type AuthUser,
} from '../../../common/security';
import { ChangePasswordDto } from '../users/dto';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { AuthResponseDto } from './dto';

/**
 * A users route that lives in AuthModule because it mints a session, and
 * UsersModule can't import AuthModule (AuthModule already imports it).
 */
@ApiTags('users')
@ApiBearerAuth()
@Throttle({ default: { ttl: THROTTLE_TTL_MS, limit: AUTH_THROTTLE_LIMIT } })
@Controller('users/me/password')
export class PasswordController {
    constructor(
        private readonly usersService: UsersService,
        private readonly authService: AuthService,
    ) {}

    @Post()
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @ApiOperation({
        summary:
            'Change own password, confirming the current one. Signs out every other session and returns a fresh one',
    })
    @ApiEnvelope(AuthResponseDto)
    @ApiResponse({
        status: 400,
        description: `${WRONG_CURRENT_PASSWORD}. ${NO_PASSWORD_SET}.`,
    })
    @ApiResponse({ status: 404, description: USER_NOT_FOUND })
    async change(
        @CurrentUser() caller: AuthUser,
        @Body() dto: ChangePasswordDto,
    ) {
        const user = await this.usersService.changePassword(caller.id, dto);
        return this.authService.issue(user);
    }
}
