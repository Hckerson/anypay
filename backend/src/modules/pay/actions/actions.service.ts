import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NATIVE_MINT } from '@solana/spl-token';
import type {
    ActionGetResponse,
    ActionPostResponse,
    ActionsJson,
    LinkedAction,
} from '@solana/actions';
import { Network } from '../../../../generated/prisma/enums';
import { USDC_MINT } from '../../../common/enums/solana';
import { CHECKOUT_PATH_PREFIX } from '../../../common/enums/pay';
import {
    ACTION_ICON_PATH,
    ACTION_MINT_PARAM_LABEL,
    ACTION_OTHER_TOKEN_LABEL,
    ACTION_PAY_LABEL,
    ACTION_PAY_PATH,
    ACTION_TITLE,
    BLINK_ACTION_PROTOCOL,
    DIAL_TO_CLUSTER,
    DIAL_TO_URL,
    MINT_QUERY_PARAM,
    SOLANA_PAY_LABEL,
    SOLANA_PAY_PATH,
    SOLANA_PAY_PROTOCOL,
} from '../../../common/enums/actions';
import { API_PREFIX } from '../../../openapi';
import { toPublicKey } from '../checkout/quote-inputs';
import { PAY_ERROR_MESSAGES, PayErrorCode } from '../../../common/enums/pay';
import { amountText, describeInvoice, isPayable } from './invoice-summary';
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

/** Fixed buttons per network: devnet settles only SOL or devnet USDC (BR-5). */
const BUTTONS: Record<Network, { symbol: string; mint: string }[]> = {
    [Network.DEVNET]: [
        { symbol: 'SOL', mint: NATIVE_MINT.toBase58() },
        { symbol: 'USDC', mint: USDC_MINT[Network.DEVNET] },
    ],
    [Network.MAINNET]: [
        { symbol: 'USDC', mint: USDC_MINT[Network.MAINNET] },
        { symbol: 'SOL', mint: NATIVE_MINT.toBase58() },
    ],
};

/** Solana Actions (Blinks) and Solana Pay transaction requests for an invoice. */
@Injectable()
export class ActionsService {
    constructor(
        private readonly requests: WalletRequestService,
        private readonly config: ConfigService,
    ) {}

    async metadata(intentId: string): Promise<ActionResult<ActionGetResponse>> {
        const intent = await this.requests.summary(intentId);
        const href = (mint: string) =>
            `/${API_PREFIX}/${ACTION_PAY_PATH}/${intent.id}?${MINT_QUERY_PARAM}=${mint}`;
        const actions: LinkedAction[] = BUTTONS[intent.network].map((b) => ({
            type: 'transaction',
            label: `${ACTION_PAY_LABEL} with ${b.symbol}`,
            href: href(b.mint),
        }));
        // Mainnet swaps any token to USDC, so the long tail gets its own input.
        if (intent.network === Network.MAINNET) {
            actions.push({
                type: 'transaction',
                label: ACTION_OTHER_TOKEN_LABEL,
                href: href(`{${MINT_QUERY_PARAM}}`),
                parameters: [
                    {
                        name: MINT_QUERY_PARAM,
                        label: ACTION_MINT_PARAM_LABEL,
                        required: true,
                    },
                ],
            });
        }
        const payable = isPayable(intent);
        return {
            network: intent.network,
            body: {
                type: 'action',
                icon: this.url(ACTION_ICON_PATH),
                title: `${ACTION_TITLE}: ${amountText(intent)}`,
                description: describeInvoice(intent),
                label: ACTION_PAY_LABEL,
                links: { actions },
                ...(payable
                    ? {}
                    : {
                          disabled: true,
                          error: {
                              message:
                                  PAY_ERROR_MESSAGES[
                                      PayErrorCode.INVOICE_NOT_PAYABLE
                                  ],
                          },
                      }),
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
                message: `${amountText(intent)} paid to ${ACTION_TITLE}. The receipt appears once the network confirms it.`,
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
