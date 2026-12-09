import { z } from 'zod';
import {
    DEFAULT_RELAYER_MIN_LAMPORTS,
    DEFAULT_SPONSOR_BUDGET_LAMPORTS_PER_HOUR,
    DEFAULT_SPONSOR_CAP_PER_HOUR,
    DEFAULT_SPONSOR_ENABLED,
    INVALID_SECRET_KEY,
} from '../enums/sponsor';
import { isSecretKey } from '../../lib/secret-key';
import { blankAsAbsent } from './env-preprocess';

/** A relayer key is optional (sponsoring is off without it) but must parse when set. */
const optionalSecretKey = z.preprocess(
    blankAsAbsent,
    z.string().refine(isSecretKey, INVALID_SECRET_KEY).optional(),
);

/** Relayer (fee sponsorship) settings, spread into the env schema. */
export const sponsorEnv = {
    RELAYER_SECRET_KEY_DEVNET: optionalSecretKey,
    RELAYER_SECRET_KEY_MAINNET: optionalSecretKey,
    SPONSOR_ENABLED: z.preprocess(
        blankAsAbsent,
        z.stringbool().default(DEFAULT_SPONSOR_ENABLED),
    ),
    SPONSOR_CAP_PER_HOUR: z.preprocess(
        blankAsAbsent,
        z.coerce
            .number()
            .int()
            .positive()
            .default(DEFAULT_SPONSOR_CAP_PER_HOUR),
    ),
    SPONSOR_BUDGET_LAMPORTS_PER_HOUR: z.preprocess(
        blankAsAbsent,
        z.coerce
            .number()
            .int()
            .positive()
            .default(DEFAULT_SPONSOR_BUDGET_LAMPORTS_PER_HOUR),
    ),
    RELAYER_MIN_LAMPORTS: z.preprocess(
        blankAsAbsent,
        z.coerce
            .number()
            .int()
            .nonnegative()
            .default(DEFAULT_RELAYER_MIN_LAMPORTS),
    ),
};
