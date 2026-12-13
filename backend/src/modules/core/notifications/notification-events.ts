import { NotificationKind } from '../../../common/enums/notifications';
import type { FiatCurrency } from '../../../../generated/prisma/enums';

export type NotificationEvent = {
    kind: NotificationKind;
    subjectId: string;
    at: Date;
    userName?: string;
    invoice?: { id: string; fiatCurrency: FiatCurrency; fiatMinor: bigint };
};

export const toNotification = (
    event: NotificationEvent,
    seenAt: Date | null,
) => ({
    id: `${event.kind}:${event.subjectId}`,
    kind: event.kind,
    at: event.at.toISOString(),
    userId:
        event.kind === NotificationKind.USER_JOINED ? event.subjectId : null,
    userName: event.userName ?? null,
    invoiceId: event.invoice?.id ?? null,
    fiatCurrency: event.invoice?.fiatCurrency ?? null,
    fiatMinor: event.invoice ? event.invoice.fiatMinor.toString() : null,
    unread: !seenAt || event.at > seenAt,
});
