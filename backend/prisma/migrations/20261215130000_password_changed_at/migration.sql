-- When the password last changed; sessions issued before it are refused. Null means never changed.
ALTER TABLE "User" ADD COLUMN "passwordChangedAt" TIMESTAMP(3);
