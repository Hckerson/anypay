import { SendTransactionError } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    connectionConfig,
    isInsufficientFunds,
    mapRpcError,
} from './rpc-errors';

const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';

const simulationFailure = (message: string, logs: string[] = []) =>
    new SendTransactionError({
        action: 'send',
        signature: '',
        transactionMessage: message,
        logs,
    });

describe('mapRpcError', () => {
    it('passes a PayError through unchanged', () => {
        const error = new PayError(PayErrorCode.VALIDATION);
        expect(mapRpcError(error)).toBe(error);
    });

    it('maps an expired blockhash to QUOTE_EXPIRED', () => {
        expect(mapRpcError(simulationFailure('Blockhash not found')).code).toBe(
            PayErrorCode.QUOTE_EXPIRED,
        );
    });

    it.each([
        [
            'an SPL transfer the payer cannot cover',
            [
                `Program ${TOKEN_PROGRAM} invoke [1]`,
                'Program log: Instruction: TransferChecked',
                'Program log: Error: insufficient funds',
                `Program ${TOKEN_PROGRAM} failed: custom program error: 0x1`,
            ],
        ],
        [
            'a SOL transfer the payer cannot cover',
            [
                'Program 11111111111111111111111111111111 invoke [1]',
                'Transfer: insufficient lamports 1000, need 5000',
                'Program 11111111111111111111111111111111 failed: custom program error: 0x1',
            ],
        ],
    ])('maps %s to INSUFFICIENT_BALANCE', (_, logs) => {
        expect(
            mapRpcError(simulationFailure('Simulation failed', logs)).code,
        ).toBe(PayErrorCode.INSUFFICIENT_BALANCE);
    });

    it('maps a fee payer with no SOL at all to INSUFFICIENT_BALANCE', () => {
        const error = simulationFailure(
            'Attempt to debit an account but found no record of a prior credit.',
        );
        expect(mapRpcError(error).code).toBe(PayErrorCode.INSUFFICIENT_BALANCE);
    });

    it('does not read a bare custom error 0x1 as insufficient funds (codes are per program)', () => {
        const error = simulationFailure('Simulation failed', [
            'Program JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4 invoke [1]',
            'Program JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4 failed: custom program error: 0x1',
        ]);
        expect(mapRpcError(error).code).toBe(PayErrorCode.SIMULATION_FAILED);
    });

    it('maps any other simulation failure to SIMULATION_FAILED', () => {
        expect(mapRpcError(simulationFailure('Simulation failed')).code).toBe(
            PayErrorCode.SIMULATION_FAILED,
        );
    });

    it('maps an HTTP 429 from the node to RATE_LIMITED', () => {
        expect(
            mapRpcError(new Error('429 Too Many Requests: rate limited')).code,
        ).toBe(PayErrorCode.RATE_LIMITED);
    });

    it.each([
        ['a network failure', new TypeError('fetch failed')],
        [
            'a request deadline',
            new DOMException('The operation timed out', 'TimeoutError'),
        ],
        ['a non-error throw', 'boom'],
    ])(
        'maps %s to RPC_UNAVAILABLE without carrying it as a cause',
        (_, error) => {
            const mapped = mapRpcError(error);
            expect(mapped.code).toBe(PayErrorCode.RPC_UNAVAILABLE);
            expect(mapped.cause).toBeUndefined();
        },
    );
});

describe('connectionConfig', () => {
    const fetchOf = () => {
        const { fetch } = connectionConfig();
        if (!fetch) throw new Error('connectionConfig has no fetch');
        return fetch;
    };

    afterEach(() => jest.restoreAllMocks());

    it('keeps confirmed commitment and no rate-limit retries', () => {
        expect(connectionConfig()).toMatchObject({
            commitment: 'confirmed',
            disableRetryOnRateLimit: true,
        });
    });

    it('gives every request a deadline signal', async () => {
        const spy = jest
            .spyOn(global, 'fetch')
            .mockResolvedValue(new Response('{}'));

        await fetchOf()('https://rpc.test', { method: 'POST' });

        const init = spy.mock.calls[0][1] as RequestInit;
        expect(init.method).toBe('POST');
        expect(init.signal).toBeInstanceOf(AbortSignal);
        expect(init.signal?.aborted).toBe(false);
    });

    it("still honours the caller's own abort signal", async () => {
        const spy = jest
            .spyOn(global, 'fetch')
            .mockResolvedValue(new Response('{}'));
        const caller = new AbortController();
        caller.abort();

        await fetchOf()('https://rpc.test', { signal: caller.signal });

        expect((spy.mock.calls[0][1] as RequestInit).signal?.aborted).toBe(
            true,
        );
    });
});

describe('isInsufficientFunds', () => {
    it.each([
        'AccountNotFound',
        'InsufficientFundsForFee',
        'InsufficientFundsForRent',
    ])('recognises the simulation error kind %s', (errKind) => {
        expect(isInsufficientFunds({ errKind, text: [] })).toBe(true);
    });

    it.each([
        ['an SPL shortfall log', ['Program log: Error: insufficient funds']],
        [
            'a SOL shortfall log',
            ['Transfer: insufficient lamports 1000, need 5000'],
        ],
        [
            'a fee payer with 0 SOL',
            'Attempt to debit an account but found no record of a prior credit.',
        ],
    ])('recognises %s', (_, text) => {
        expect(isInsufficientFunds({ text })).toBe(true);
    });

    it('does not read a bare custom error 0x1 or an unrelated kind as a shortfall', () => {
        expect(
            isInsufficientFunds({
                errKind: 'InstructionError',
                text: [
                    'Program JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4 failed: custom program error: 0x1',
                ],
            }),
        ).toBe(false);
    });
});
