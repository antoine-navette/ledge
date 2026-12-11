import type { components } from '../../types.gen.ts';
import type { MonthlySummary } from '../entities/MonthlySummary.ts';

export const MonthlySummaryMapper = {
    toEntity: (schema: components['schemas']['MonthlySummary']): MonthlySummary => ({
        month: Temporal.PlainYearMonth.from(schema.month),
        incomes: schema.incomes,
        needs: schema.needs,
        wants: schema.wants,
        investments: schema.investments,
    }),
};
