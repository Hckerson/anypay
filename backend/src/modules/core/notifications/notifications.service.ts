import { Injectable } from '@nestjs/common';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { UserRepo } from '../../../common/repos/user.repo';
import {
    NOTIFICATION_FEED_SIZE,
    NotificationKind,
} from '../../../common/enums/notifications';
import {
    IntentStatus,
    PaymentStatus,
    UserRole,
} from '../../../../generated/prisma/enums';
import type { AuthUser } from '../../../common/security';
import { NotificationFeedResponseDto } from './dto';
import { toNotification, type NotificationEvent } from './notification-events';

const invoiceFields = {
    id: true,
    fiatCurrency: true,
    fiatMinor: true,
} as const;

@Injectable()
export class NotificationsService {
    constructor(
        private readonly userRepo: UserRepo,
        private readonly invoiceRepo: InvoiceRepo,
        private readonly paymentRepo: PaymentRepo,
    ) {}

    async feed(caller: AuthUser): Promise<NotificationFeedResponseDto> {
        const [me, events] = await Promise.all([
            this.userRepo.findUnique({
                where: { id: caller.id },
                select: { notificationsSeenAt: true },
            }),
            caller.role === UserRole.ADMIN
                ? this.adminEvents(caller.id)
                : Promise.resolve<NotificationEvent[]>([]),
        ]);
        const items = events.map((event) =>
            toNotification(event, me?.notificationsSeenAt ?? null),
        );
        return { items, unread: items.filter((item) => item.unread).length };
    }

    async markSeen(caller: AuthUser): Promise<NotificationFeedResponseDto> {
        await this.userRepo.update({
            where: { id: caller.id },
            data: { notificationsSeenAt: new Date() },
            select: { id: true },
        });
        return this.feed(caller);
    }

    private async adminEvents(callerId: string): Promise<NotificationEvent[]> {
        const take = NOTIFICATION_FEED_SIZE;
        const [joined, paid, review] = await Promise.all([
            this.userRepo.findMany({
                where: { id: { not: callerId } },
                select: { id: true, fullName: true, createdAt: true },
                orderBy: { createdAt: 'desc' },
                take,
            }),
            this.invoiceRepo.findMany({
                where: { status: IntentStatus.PAID, paidAt: { not: null } },
                select: { ...invoiceFields, paidAt: true },
                orderBy: { paidAt: 'desc' },
                take,
            }),
            this.paymentRepo.findMany({
                where: { status: PaymentStatus.UNMATCHED },
                select: {
                    id: true,
                    submittedAt: true,
                    intent: { select: invoiceFields },
                },
                orderBy: { submittedAt: 'desc' },
                take,
            }),
        ]);
        return [
            ...joined.map((user) => ({
                kind: NotificationKind.USER_JOINED,
                subjectId: user.id,
                at: user.createdAt,
                userName: user.fullName,
            })),
            ...paid.flatMap(({ paidAt, ...invoice }) =>
                paidAt
                    ? [
                          {
                              kind: NotificationKind.BILL_PAID,
                              subjectId: invoice.id,
                              at: paidAt,
                              invoice,
                          },
                      ]
                    : [],
            ),
            ...review.map((payment) => ({
                kind: NotificationKind.BILL_NEEDS_REVIEW,
                subjectId: payment.id,
                at: payment.submittedAt,
                invoice: payment.intent,
            })),
        ]
            .sort((a, b) => b.at.getTime() - a.at.getTime())
            .slice(0, take);
    }
}
