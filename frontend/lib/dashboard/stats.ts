import "server-only";
import { cache } from "react";
import { backendFetch } from "@/lib/api-server";
import { REQUEST_FAILED } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import { periodSeriesResponseDtoSchema, periodTotalResponseDtoSchema } from "@/lib/contract/schemas";
import { SIGNUP_SOURCE_NAMES, sampleSignupSeries, sampleSignupTotal, splitBySource } from "@/lib/data/signups";
import { SERIES_LENGTH } from "@/lib/stats/constants";
import { dateParam, periodKey, previousKey, seriesKeys, shortLabel } from "@/lib/stats/period";
import type { ActionResult } from "@/lib/types/api";
import type { SignupPoint, SignupSeries, SignupStats, SignupTotal, StatsPeriod } from "@/lib/types/stats";
import { toActionResult } from "@/lib/utils/action-result";
import { samplesOn } from "@/lib/utils/samples";

const UNREACHABLE = 503;

const withSamples = async <T>(live: () => Promise<ActionResult<T>>, sample: () => T): Promise<ActionResult<T>> => {
    const result = await live().catch((): ActionResult<T> => ({ ok: false, status: UNREACHABLE, message: REQUEST_FAILED }));
    return result.ok || !samplesOn() ? result : { ok: true, data: sample() };
};

export const getSignupTotal = cache(
    (period: StatsPeriod, date?: string): Promise<ActionResult<SignupTotal>> =>
        withSamples(
            async () => toActionResult(await backendFetch(routes.statsUsersTotal({ period, date })), periodTotalResponseDtoSchema),
            () => sampleSignupTotal(period, new Date(), date),
        ),
);

export const getSignupSeries = cache(
    (period: StatsPeriod): Promise<ActionResult<SignupSeries>> =>
        withSamples(
            async () => toActionResult(await backendFetch(routes.statsUsersSeries({ period })), periodSeriesResponseDtoSchema),
            () => sampleSignupSeries(period, new Date()),
        ),
);

export const getSignupSources = (period: StatsPeriod, points: { key: string; value: number }[]): SignupPoint[] =>
    points.map(({ key, value }) => ({ key, label: shortLabel(period, key), values: splitBySource(key, value) }));

const failureOf = (results: ActionResult<unknown>[]): ActionResult<never> => {
    const failed = results.find((result) => !result.ok);
    return failed && !failed.ok ? failed : { ok: false, status: UNREACHABLE, message: REQUEST_FAILED };
};

export const getSignupStats = async (period: StatsPeriod): Promise<ActionResult<SignupStats>> => {
    const keys = seriesKeys(period, SERIES_LENGTH[period], new Date());
    const currentKey = keys[keys.length - 1];
    const lastBeforeKey = previousKey(period, currentKey);
    const priorKey = previousKey(period, keys[0]);
    const [series, total, previous, prior] = await Promise.all([
        getSignupSeries(period),
        getSignupTotal(period),
        getSignupTotal(period, dateParam(period, lastBeforeKey)),
        getSignupTotal(period, dateParam(period, priorKey)),
    ]);
    if (!series.ok || !total.ok || !previous.ok || !prior.ok) return failureOf([series, total, previous, prior]);
    const known = new Map([
        [periodKey(period, new Date(total.data.start)), total.data.total],
        [periodKey(period, new Date(previous.data.start)), previous.data.total],
    ]);
    const points = series.data.points.map(({ key, value }) => ({ key, value: known.get(key) ?? value }));
    const firstKey = points[0]?.key ?? priorKey;
    return {
        ok: true,
        data: {
            period,
            total: total.data,
            sources: SIGNUP_SOURCE_NAMES,
            prior: getSignupSources(period, [{ key: previousKey(period, firstKey), value: prior.data.total }])[0],
            points: getSignupSources(period, points),
        },
    };
};
