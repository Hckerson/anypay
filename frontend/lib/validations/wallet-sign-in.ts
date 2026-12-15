import { z } from "zod";
import { walletVerifyDtoSchema } from "@/lib/contract/schemas";

export const walletVerifySchema = walletVerifyDtoSchema.extend({
    nonce: z.string().regex(/^[0-9a-f]{32}$/),
    address: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),
    publicKey: z.base64(),
    signedMessage: z.base64(),
    signature: z.base64(),
});
