import type { Request, Response } from 'express';
import {
    ACTION_VERSION,
    ACTION_VERSION_HEADER,
} from '../../../common/enums/actions';
import { actionVersionHeader } from './action-version.middleware';

describe('actionVersionHeader', () => {
    it('stamps the Actions version before the route runs, so errors carry it too', () => {
        const setHeader = jest.fn();
        const next = jest.fn();

        actionVersionHeader(
            {} as Request,
            { setHeader } as unknown as Response,
            next,
        );

        expect(setHeader).toHaveBeenCalledWith(
            ACTION_VERSION_HEADER,
            ACTION_VERSION,
        );
        expect(next).toHaveBeenCalledTimes(1);
    });
});
