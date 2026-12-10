-- Sponsored (zero-SOL) payments: the hash of the transaction message the relayer will co-sign.
ALTER TABLE "QuoteSnapshot" ADD COLUMN "messageHash" TEXT;
-- The most lamports the relayer may spend co-signing it (what the reimbursement repays).
ALTER TABLE "QuoteSnapshot" ADD COLUMN "relayerAllowanceLamports" BIGINT;
