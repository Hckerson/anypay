import type { ConfigService } from '@nestjs/config';
import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair } from '@solana/web3.js';
import { IntentStatus, Network } from '../../../../generated/prisma/enums';
import { USDC_MINT } from '../../../common/enums/solana';
import { PAY_ERROR_MESSAGES, PayErrorCode } from '../../../common/enums/pay';
import {
    ACTION_LIVE_DISABLED_MESSAGE,
    ACTION_SENT_MESSAGE,
} from '../../../common/enums/actions';
import type { InvoiceSummary } from './invoice-summary';
import type { WalletRequestService } from './wallet-request.service';
import { ActionsService } from './actions.service';

const ID = '3f2b7c1e-0000-4000-8000-000000000001';
const VENDOR = '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';

const intent = (o: Partial<InvoiceSummary> = {}): InvoiceSummary => ({
    id: ID,
    network: Network.DEVNET,
    status: IntentStatus.OPEN,
    fiatCurrency: 'NGN',
    fiatMinor: 2_500_000n,
    usdcTargetMinor: 16_000_000n,
    usdcReceivedMinor: 0n,
    destination: VENDOR,
    note: 'Jollof x2',
    ...o,
});

const setup = (summary = intent(), live = true) => {
    const requests = {
        summary: jest.fn().mockResolvedValue(summary),
        build: jest
            .fn()
            .mockResolvedValue({ transaction: 'BASE64TX', intent: summary }),
    };
    const config = {
        getOrThrow: (key: string) =>
            key === 'LIVE_ENABLED' ? live : 'https://api.anypay.test/',
    } as unknown as ConfigService;
    return {
        requests,
        service: new ActionsService(
            requests as unknown as WalletRequestService,
            config,
        ),
    };
};

describe('ActionsService', () => {
    it('describes a devnet invoice with SOL and USDC buttons', async () => {
        const { service } = setup();
        const { body, network } = await service.metadata(ID);
        expect(network).toBe(Network.DEVNET);
        expect(body).toMatchObject({
            type: 'action',
            icon: 'https://api.anypay.test/api/actions/icon.svg',
            title: 'AnyPay: ₦25,000.00',
            label: 'Pay',
        });
        expect(body.description).toContain(
            'Pay ₦25,000.00 to 7xKX…gAsU for "Jollof x2"',
        );
        expect(body.links?.actions).toEqual([
            {
                type: 'transaction',
                label: 'Pay with SOL',
                href: `/api/actions/pay/${ID}?mint=${NATIVE_MINT.toBase58()}`,
            },
            {
                type: 'transaction',
                label: 'Pay with USDC',
                href: `/api/actions/pay/${ID}?mint=${USDC_MINT[Network.DEVNET]}`,
            },
        ]);
        expect(body.disabled).toBeUndefined();
    });

    it('adds a any-token input on mainnet', async () => {
        const { service } = setup(intent({ network: Network.MAINNET }));
        const { body } = await service.metadata(ID);
        const last = body.links?.actions.at(-1);
        expect(last).toMatchObject({
            label: 'Pay with another token',
            href: `/api/actions/pay/${ID}?mint={mint}`,
            parameters: [{ name: 'mint', required: true }],
        });
    });

    it('disables the Blink once the invoice is paid', async () => {
        const { service } = setup(intent({ status: IntentStatus.PAID }));
        const { body } = await service.metadata(ID);
        expect(body.disabled).toBe(true);
        expect(body.error?.message).toBe(
            PAY_ERROR_MESSAGES[PayErrorCode.INVOICE_NOT_PAYABLE],
        );
    });

    it('disables a mainnet Blink honestly while live payments are off', async () => {
        const { service } = setup(intent({ network: Network.MAINNET }), false);
        const { body } = await service.metadata(ID);
        expect(body.disabled).toBe(true);
        expect(body.error?.message).toBe(ACTION_LIVE_DISABLED_MESSAGE);
    });

    it('keeps a devnet Blink open while live payments are off', async () => {
        const { service } = setup(intent(), false);
        const { body } = await service.metadata(ID);
        expect(body.disabled).toBeUndefined();
    });

    it('builds the transaction through the shared quote path', async () => {
        const { service, requests } = setup();
        const account = Keypair.generate().publicKey.toBase58();
        const { body } = await service.transaction(ID, account, undefined);
        expect(requests.build).toHaveBeenCalledWith(ID, account, undefined);
        expect(body).toEqual({
            type: 'transaction',
            transaction: 'BASE64TX',
            message: ACTION_SENT_MESSAGE,
        });
    });

    it('rejects an account that is not a public key', async () => {
        const { service } = setup();
        await expect(
            service.transaction(ID, 'bad', undefined),
        ).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
    });

    it('builds share links: dial.to Blink and an encoded Solana Pay URL', async () => {
        const { service } = setup();
        const links = await service.links(ID);
        const actionUrl = `https://api.anypay.test/api/actions/pay/${ID}`;
        expect(links.actionUrl).toBe(actionUrl);
        const blink = new URL(links.blinkUrl);
        expect(blink.origin).toBe('https://dial.to');
        expect(blink.searchParams.get('action')).toBe(
            `solana-action:${actionUrl}`,
        );
        expect(blink.searchParams.get('cluster')).toBe('devnet');
        expect(links.solanaPayUrl).toBe(
            `solana:${encodeURIComponent(`https://api.anypay.test/api/solana-pay/${ID}`)}`,
        );
    });

    it('maps the action paths in actions.json', () => {
        const { service } = setup();
        expect(service.actionsJson()).toEqual({
            rules: [
                {
                    pathPattern: '/api/actions/pay/**',
                    apiPath: '/api/actions/pay/**',
                },
            ],
        });
    });
});
