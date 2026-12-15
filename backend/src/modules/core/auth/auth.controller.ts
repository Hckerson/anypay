import { AuthService } from './auth.service';
import { WalletAuthService } from './wallet-auth.service';
import {
    LoginDto,
    RegisterDto,
    AuthResponseDto,
    WalletNonceDto,
    WalletNonceResponseDto,
    WalletVerifyDto,
} from './dto';
import { ApiTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { Post, Body, HttpCode, Controller, HttpStatus } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiEnvelope } from '../../../common/decorators/api-envelope.decorator';
import {
    AUTH_THROTTLE_LIMIT,
    THROTTLE_TTL_MS,
} from '../../../common/enums/cache';
import {
    ACCOUNT_SUSPENDED,
    INVALID_CREDENTIALS,
    SIWS_EXPIRED,
    SIWS_INVALID,
} from '../../../common/enums/auth';

@ApiTags('auth')
@Throttle({ default: { ttl: THROTTLE_TTL_MS, limit: AUTH_THROTTLE_LIMIT } })
@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly walletAuthService: WalletAuthService,
    ) {}

    @Post('register')
    @ApiOperation({ summary: 'Register a new user' })
    @ApiEnvelope(AuthResponseDto, { status: 201 })
    @ApiResponse({ status: 409, description: 'User already exists' })
    async register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Login and get JWT token' })
    @ApiEnvelope(AuthResponseDto)
    @ApiResponse({ status: 401, description: INVALID_CREDENTIALS })
    @ApiResponse({ status: 403, description: ACCOUNT_SUSPENDED })
    async login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    @Post('wallet/nonce')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary:
            'Start Sign In With Solana: the server-built input (valid 5 minutes) and its message text',
    })
    @ApiEnvelope(WalletNonceResponseDto)
    async walletNonce(@Body() dto: WalletNonceDto) {
        return this.walletAuthService.nonce(dto);
    }

    @Post('wallet/verify')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary:
            'Finish Sign In With Solana: verify the signature, then sign in (creating the account on first use)',
    })
    @ApiEnvelope(AuthResponseDto)
    @ApiResponse({
        status: 401,
        description: `${SIWS_EXPIRED} ${SIWS_INVALID}`,
    })
    @ApiResponse({ status: 403, description: ACCOUNT_SUSPENDED })
    async walletVerify(@Body() dto: WalletVerifyDto) {
        return this.walletAuthService.verify(dto);
    }
}
