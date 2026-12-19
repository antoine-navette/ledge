import type { MonthlySummary } from '../../application/readers/transaction/monthly-summaries.reader.js';
import type { MonthlySummarySchema } from '../schemas/resources/monthly-summary.schema.js';

export const MonthlySummaryPresenter = {
    toSchema: (summary: MonthlySummary): MonthlySummarySchema => ({
        month: summary.month.toString(),
        incomes: summary.incomes,
        needs: summary.needs,
        wants: summary.wants,
        investments: summary.investments,
    }),
};
