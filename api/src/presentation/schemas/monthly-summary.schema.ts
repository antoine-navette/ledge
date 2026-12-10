import z from 'zod';
import { isoMonthSchema } from './plain-year-month.schema.js';

// The totals of one month, in cents. Expenses are split by category, investments stay apart
export const monthlySummarySchema = z
    .object({
        month: isoMonthSchema,
        incomes: z.int(),
        needs: z.int(),
        wants: z.int(),
        investments: z.int(),
    })
    .meta({ id: 'MonthlySummary' });

export type MonthlySummarySchema = z.output<typeof monthlySummarySchema>;
