import { Injectable } from '@nestjs/common';
import type { Network } from '../../../../generated/prisma/enums';
import { RelayerService } from '../settlement/relayer.service';
import { type QuoteBinding, parseSigned } from './signed-transaction';
import { parseSponsored } from './sponsored-transaction';

export interface SubmittedQuote extends QuoteBinding {
    id: string;
    /** Set only on a sponsored quote: the message the relayer agreed to co-sign. */
    messageHash: string | null;
    /** Sponsored only: the most lamports the relayer may spend co-signing it. */
    relayerAllowanceLamports: bigint | null;
    intent: { network: Network };
}

export interface ReadyPayment {
    payer: string;
    /** The transaction id: the fee payer's signature (the relayer's, when sponsored). */
    signature: string;
    /** Fully signed bytes to broadcast. */
    raw: Buffer;
}

/**
 * Turns a buyer-signed submission into a broadcastable payment. Pay-your-own-fee: checked
 * and sent as is. Sponsored: checked, then co-signed by the relayer (hash, cap, simulation;
 * Ed25519 is deterministic, so the id is known before the row is written and broadcast).
 */
@Injectable()
export class SignedPayments {
    constructor(private readonly relayer: RelayerService) {}

    async ready(raw: Buffer, quote: SubmittedQuote): Promise<ReadyPayment> {
        const { network } = quote.intent;
        if (quote.messageHash === null) {
            return { ...parseSigned(raw, quote, network), raw };
        }
        const transaction = parseSponsored(
            raw,
            { owner: quote.owner, messageHash: quote.messageHash },
            network,
            this.relayer.publicKey(network),
        );
        const signed = await this.relayer.cosign(network, transaction, {
            id: quote.id,
            messageHash: quote.messageHash,
            owner: quote.owner,
            allowanceLamports: quote.relayerAllowanceLamports,
        });
        return { payer: quote.owner, ...signed };
    }
}
