import { ApiProperty } from '@nestjs/swagger';
import { FiatCurrency } from '../../../../../generated/prisma/enums';
import { NotificationKind } from '../../../../common/enums/notifications';

export class NotificationResponseDto {
    @ApiProperty({ description: 'Stable per event: kind and subject id' })
    id: string;

    @ApiProperty({ enum: NotificationKind, enumName: 'NotificationKind' })
    kind: NotificationKind;

    @ApiProperty({ format: 'date-time' })
    at: string;

    @ApiProperty({ type: String, format: 'uuid', nullable: true })
    userId: string | null;

    @ApiProperty({ type: String, nullable: true })
    userName: string | null;

    @ApiProperty({ type: String, format: 'uuid', nullable: true })
    invoiceId: string | null;

    @ApiProperty({ enum: FiatCurrency, nullable: true })
    fiatCurrency: FiatCurrency | null;

    @ApiProperty({
        type: String,
        nullable: true,
        description: 'Fiat amount in minor units',
    })
    fiatMinor: string | null;

    @ApiProperty()
    unread: boolean;
}

export class NotificationFeedResponseDto {
    @ApiProperty({ type: [NotificationResponseDto] })
    items: NotificationResponseDto[];

    @ApiProperty({ type: 'integer' })
    unread: number;
}
