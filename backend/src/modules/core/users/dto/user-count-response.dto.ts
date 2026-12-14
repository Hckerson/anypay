import { ApiProperty } from '@nestjs/swagger';

export class UserCountResponseDto {
    @ApiProperty({ type: 'integer' })
    total: number;
}
