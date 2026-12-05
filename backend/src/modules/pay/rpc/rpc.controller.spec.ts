import type { INestApplication } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { ResponseInterceptor } from '../../../common/interceptors/response.interceptor';
import { HttpExceptionFilter } from '../../../common/filters/http-exception.filter';
import { PayErrorCode } from '../../../common/enums/pay';
import { RpcController } from './rpc.controller';
import { RpcService } from './rpc.service';
import { SolanaRpcClient } from './solana-rpc.client';

const SECRET = 'helius-secret';
const DEVNET_URL = `https://devnet.rpc.test/?api-key=${SECRET}`;
const call = (method: string, id = 1) => ({ jsonrpc: '2.0', id, method });
const blockhashResult = {
    jsonrpc: '2.0',
    id: 1,
    result: {
        context: { slot: 1 },
        value: { blockhash: 'abc', lastValidBlockHeight: 2 },
    },
};

describe('POST /rpc/:network', () => {
    let app: INestApplication<App>;
    let fetchMock: jest.SpyInstance;
    let logs: jest.SpyInstance[];

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            controllers: [RpcController],
            providers: [
                RpcService,
                SolanaRpcClient,
                {
                    provide: ConfigService,
                    useValue: new ConfigService({
                        SOLANA_DEVNET_RPC_URL: DEVNET_URL,
                    }),
                },
            ],
        }).compile();
        app = moduleRef.createNestApplication();
        app.useGlobalFilters(new HttpExceptionFilter());
        app.useGlobalInterceptors(new ResponseInterceptor(app.get(Reflector)));
        await app.init();
    });

    afterAll(() => app.close());

    beforeEach(() => {
        fetchMock = jest.spyOn(global, 'fetch');
        logs = (['log', 'warn', 'error'] as const).map((level) =>
            jest.spyOn(Logger.prototype, level).mockImplementation(),
        );
    });

    afterEach(() => {
        const logged = logs
            .flatMap((spy) => spy.mock.calls as unknown[][])
            .flat();
        expect(JSON.stringify(logged)).not.toContain(SECRET);
        jest.restoreAllMocks();
    });

    const post = (body: unknown, network = 'DEVNET') =>
        request(app.getHttpServer())
            .post(`/rpc/${network}`)
            .send(body as object);

    it('forwards an allowed method and returns the raw JSON-RPC body (no envelope)', async () => {
        fetchMock.mockResolvedValueOnce(
            new Response(JSON.stringify(blockhashResult)),
        );

        const res = await post(call('getLatestBlockhash')).expect(200);

        expect(res.body).toEqual(blockhashResult);
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toBe(DEVNET_URL);
        expect(JSON.parse(init.body as string)).toEqual(
            call('getLatestBlockhash'),
        );
    });

    it('forwards an all-allowed batch', async () => {
        const batch = [call('getBalance', 1), call('getSignatureStatuses', 2)];
        fetchMock.mockResolvedValueOnce(new Response('[]'));

        await post(batch).expect(200);

        const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(JSON.parse(init.body as string)).toEqual(batch);
    });

    it('answers a disallowed method with JSON-RPC -32601 and never forwards it', async () => {
        const res = await post(call('sendTransaction', 7)).expect(200);

        expect(res.body).toEqual({
            jsonrpc: '2.0',
            id: 7,
            error: {
                code: -32601,
                message: 'Method not allowed: sendTransaction',
            },
        });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects a whole batch containing a disallowed method', async () => {
        const res = await post([
            call('getBalance', 1),
            call('requestAirdrop', 2),
        ]).expect(200);

        expect(res.body).toMatchObject({ id: null, error: { code: -32601 } });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('answers a malformed body with JSON-RPC -32600', async () => {
        const res = await post({ method: 'getBalance' }).expect(200);

        expect(res.body).toMatchObject({ id: null, error: { code: -32600 } });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects an unknown network', async () => {
        await post(call('getBalance'), 'TESTNET').expect(422);
    });

    it('reports RPC_UNAVAILABLE when the network has no RPC URL', async () => {
        const res = await post(call('getBalance'), 'MAINNET').expect(503);

        expect(res.body).toMatchObject({ code: PayErrorCode.RPC_UNAVAILABLE });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('reports RPC_UNAVAILABLE without leaking the URL when the upstream fails', async () => {
        fetchMock.mockRejectedValueOnce(
            new TypeError(`fetch failed for ${DEVNET_URL}`),
        );

        const res = await post(call('getBalance')).expect(503);

        expect(res.body).toMatchObject({ code: PayErrorCode.RPC_UNAVAILABLE });
        expect(JSON.stringify(res.body)).not.toContain(SECRET);
    });
});
