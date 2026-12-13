-- When the user last opened their notifications; newer events count as unread. Null means never opened.
ALTER TABLE "User" ADD COLUMN "notificationsSeenAt" TIMESTAMP(3);
