import { Test } from '@nestjs/testing';
import { UserRole } from '../../../../generated/prisma/enums';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { UserRepo } from '../../../common/repos/user.repo';
import { NotificationKind } from '../../../common/enums/notifications';
import type { AuthUser } from '../../../common/security';
import { NotificationsService } from './notifications.service';

const ADMIN: AuthUser = {
    id: 'usr_9',
    name: 'Admin',
    email: 'a@example.com',
    role: UserRole.ADMIN,
};
const MEMBER: AuthUser = {
    id: 'usr_1',
    name: 'Ada',
    email: 'ada@example.com',
    role: UserRole.USER,
};

const at = (iso: string) => new Date(iso);

const serviceWith = async (seenAt: Date | null) => {
    const user = {
        findUnique: jest
            .fn()
            .mockResolvedValue({ notificationsSeenAt: seenAt }),
        findMany: jest.fn().mockResolvedValue([
            {
                id: 'usr_2',
                fullName: 'Grace Hopper',
                createdAt: at('2026-12-10T10:00:00Z'),
            },
        ]),
        update: jest.fn().mockResolvedValue({ id: 'usr_9' }),
    };
    const invoice = {
        findMany: jest.fn().mockResolvedValue([
            {
                id: 'inv_1',
                fiatCurrency: 'NGN',
                fiatMinor: 1500000n,
                paidAt: at('2026-12-12T10:00:00Z'),
            },
        ]),
    };
    const payment = {
        findMany: jest.fn().mockResolvedValue([
            {
                id: 'pay_1',
                submittedAt: at('2026-12-11T10:00:00Z'),
                intent: { id: 'inv_2', fiatCurrency: 'USD', fiatMinor: 2500n },
            },
        ]),
    };
    const moduleRef = await Test.createTestingModule({
        providers: [
            NotificationsService,
            { provide: UserRepo, useValue: user },
            { provide: InvoiceRepo, useValue: invoice },
            { provide: PaymentRepo, useValue: payment },
        ],
    }).compile();
    return {
        service: moduleRef.get(NotificationsService),
        user,
        invoice,
        payment,
    };
};

describe('NotificationsService.feed', () => {
    it('merges sign-ups, paid bills and payments needing review, newest first', async () => {
        const { service } = await serviceWith(null);

        const feed = await service.feed(ADMIN);

        expect(feed.items.map((item) => item.kind)).toEqual([
            NotificationKind.BILL_PAID,
            NotificationKind.BILL_NEEDS_REVIEW,
            NotificationKind.USER_JOINED,
        ]);
        expect(feed.items[0]).toMatchObject({
            invoiceId: 'inv_1',
            fiatCurrency: 'NGN',
            fiatMinor: '1500000',
        });
        expect(feed.items[2]).toMatchObject({
            userId: 'usr_2',
            userName: 'Grace Hopper',
        });
        expect(feed.unread).toBe(3);
    });

    it('counts only events after the last time the feed was seen', async () => {
        const { service } = await serviceWith(at('2026-12-11T12:00:00Z'));

        const feed = await service.feed(ADMIN);

        expect(feed.unread).toBe(1);
        expect(feed.items.find((item) => item.unread)?.kind).toBe(
            NotificationKind.BILL_PAID,
        );
    });

    it('never lists the admin as a new sign-up', async () => {
        const { service, user } = await serviceWith(null);

        await service.feed(ADMIN);

        expect(user.findMany).toHaveBeenCalledWith(
            expect.objectContaining({ where: { id: { not: ADMIN.id } } }),
        );
    });

    it('gives a member an empty feed instead of system events', async () => {
        const { service, invoice, payment } = await serviceWith(null);

        await expect(service.feed(MEMBER)).resolves.toEqual({
            items: [],
            unread: 0,
        });
        expect(invoice.findMany).not.toHaveBeenCalled();
        expect(payment.findMany).not.toHaveBeenCalled();
    });
});

describe('NotificationsService.markSeen', () => {
    it('stamps the time on the caller only', async () => {
        const { service, user } = await serviceWith(null);

        await service.markSeen(ADMIN);

        const [args] = user.update.mock.calls[0] as [
            { where: { id: string }; data: { notificationsSeenAt: unknown } },
        ];
        expect(args.where).toEqual({ id: ADMIN.id });
        expect(args.data.notificationsSeenAt).toBeInstanceOf(Date);
    });
});
