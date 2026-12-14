import type { PeriodSeriesResponseDto, PeriodTotalResponseDto } from "@/lib/contract/schemas";

export type StatsPeriod = PeriodTotalResponseDto["period"];

export type SignupTotal = PeriodTotalResponseDto;

export type SignupSeries = PeriodSeriesResponseDto;

export type SignupPoint = { key: string; label: string; values: number[] };

export type SignupStats = {
    period: StatsPeriod;
    total: SignupTotal;
    sources: readonly string[];
    prior: SignupPoint;
    points: SignupPoint[];
};
