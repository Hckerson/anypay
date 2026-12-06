import { PayError } from '../../../common/errors/pay.error';
import { BROADCAST_REJECTED_CODES } from '../../../common/enums/pay';
import { ALREADY_PROCESSED } from '../../../common/enums/solana';
import type { DevnetConnection } from '../settlement/devnet-connection';
import type { MainnetConnection } from '../settlement/mainnet-connection';

/** Sends a signed transaction; a resend of one that already landed is success. */
export const sendSigned = (
    rpc: DevnetConnection | MainnetConnection,
    raw: Buffer,
): Promise<string> =>
    rpc.run((c) =>
        c.sendRawTransaction(raw).catch((error: unknown) => {
            if (
                error instanceof Error &&
                error.message.includes(ALREADY_PROCESSED)
            ) {
                return '';
            }
            throw error;
        }),
    );

/** The cluster refused the transaction before forwarding it, so it can never land. */
export const refusedBeforeForwarding = (error: unknown): boolean =>
    error instanceof PayError && BROADCAST_REJECTED_CODES.includes(error.code);
