import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
    ActionGetResponse,
    ActionPostResponse,
    ActionsJson,
} from '@solana/actions';
import { Network } from '../../../../generated/prisma/enums';
import { CHECKOUT_PATH_PREFIX } from '../../../common/enums/pay';
import {
    ACTION_ICON_PATH,
    ACTION_PAY_LABEL,
    ACTION_PAY_PATH,
    ACTION_SENT_MESSAGE,
    ACTION_TITLE,
    BLINK_ACTION_PROTOCOL,
    DIAL_TO_CLUSTER,
    DIAL_TO_URL,
    SOLANA_PAY_LABEL,
    SOLANA_PAY_PATH,
    SOLANA_PAY_PROTOCOL,
} from '../../../common/enums/actions';
import { API_PREFIX } from '../../../openapi';
import { toPublicKey } from '../checkout/quote-inputs';
import {
    amountText,
    describeInvoice,
    unpayableReason,
} from './invoice-summary';
import { blinkActions } from './blink-actions';
import { WalletRequestService } from './wallet-request.service';
import { ShareLinksResponseDto } from './dto';

/** The one ActionPostResponse variant we answer with. */
export type ActionTransaction = Extract<
    ActionPostResponse,
    { type: 'transaction' }
>;

export interface ActionResult<T> {
    body: T;
    network: Network;
}

/** Solana Actions (Blinks) and Solana Pay transaction requests for an invoice. */
@Injectable()
export class ActionsService {
    constructor(
        private readonly requests: WalletRequestService,
        private readonly config: ConfigService,
    ) {}

    async metadata(intentId: string): Promise<ActionResult<ActionGetResponse>> {
        const intent = await this.requests.summary(intentId);
        const actions = blinkActions(intent.id, intent.network);
        const reason = unpayableReason(
            intent,
            this.config.getOrThrow<boolean>('LIVE_ENABLED'),
        );
        return {
            network: intent.network,
            body: {
                type: 'action',
                icon: this.url(ACTION_ICON_PATH),
                title: `${ACTION_TITLE}: ${amountText(intent)}`,
                description: describeInvoice(intent),
                label: ACTION_PAY_LABEL,
                links: { actions },
                ...(reason
                    ? { disabled: true, error: { message: reason } }
                    : {}),
            },
        };
    }

    async transaction(
        intentId: string,
        account: string,
        mint: string | undefined,
    ): Promise<ActionResult<ActionTransaction>> {
        const owner = toPublicKey(account).toBase58();
        const { transaction, intent } = await this.requests.build(
            intentId,
            owner,
            mint,
        );
        return {
            network: intent.network,
            body: {
                type: 'transaction',
                transaction,
                message: ACTION_SENT_MESSAGE,
            },
        };
    }

    /** Solana Pay transaction-request GET: the label and icon a wallet shows before POSTing. */
    async solanaPayLabel(
        intentId: string,
    ): Promise<{ label: string; icon: string }> {
        const intent = await this.requests.summary(intentId);
        return {
            label: `${SOLANA_PAY_LABEL} · ${amountText(intent)}`,
            icon: this.url(ACTION_ICON_PATH),
        };
    }

    /** Maps every action path on this domain to itself (served at /actions.json). */
    actionsJson(): ActionsJson {
        const path = `/${API_PREFIX}/${ACTION_PAY_PATH}/**`;
        return { rules: [{ pathPattern: path, apiPath: path }] };
    }

    async links(intentId: string): Promise<ShareLinksResponseDto> {
        const intent = await this.requests.summary(intentId);
        const actionUrl = this.url(`${ACTION_PAY_PATH}/${intent.id}`);
        const blink = new URL(DIAL_TO_URL);
        blink.searchParams.set(
            'action',
            `${BLINK_ACTION_PROTOCOL}${actionUrl}`,
        );
        blink.searchParams.set('cluster', DIAL_TO_CLUSTER[intent.network]);
        return {
            checkoutPath: `${CHECKOUT_PATH_PREFIX}${intent.id}`,
            actionUrl,
            blinkUrl: blink.toString(),
            solanaPayUrl: `${SOLANA_PAY_PROTOCOL}${encodeURIComponent(
                this.url(`${SOLANA_PAY_PATH}/${intent.id}`),
            )}`,
        };
    }

    private url(path: string): string {
        const base = this.config
            .getOrThrow<string>('PUBLIC_API_URL')
            .replace(/\/$/, '');
        return `${base}/${API_PREFIX}/${path}`;
    }
}
