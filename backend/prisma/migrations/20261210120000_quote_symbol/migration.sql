-- The token symbol the buyer saw at quote time, for receipts. Null on older quotes and unknown tokens.
ALTER TABLE "QuoteSnapshot" ADD COLUMN "symbol" TEXT;
