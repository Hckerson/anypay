import type { NextFunction, Request, Response } from 'express';
import {
    ACTION_VERSION,
    ACTION_VERSION_HEADER,
} from '../../../common/enums/actions';

/**
 * Sets the Actions spec version before guards run, so errors carry it too (a throttle 429
 * never reaches an interceptor). Chain ids need the invoice, so only successes add them.
 */
export const actionVersionHeader = (
    _req: Request,
    res: Response,
    next: NextFunction,
): void => {
    res.setHeader(ACTION_VERSION_HEADER, ACTION_VERSION);
    next();
};
