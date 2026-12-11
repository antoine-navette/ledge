import type { Transaction } from '../../../domain/entities/transaction.js';

// The totals of one month, in cents, computed by the store rather than added up transaction by transaction. A read
// model, not an entity: it holds no business rule, it only serves the statistics. Expenses are split by category, the
// way they are compared, and investments stay apart, since they aren't spent
export type MonthlySummary = Readonly<{
    month: Temporal.PlainYearMonth;
    incomes: number;
    needs: number;
    wants: number;
    investments: number;
}>;

export interface MonthlySummariesReader {
    // From the first month to the last, both included, in order. Only the months with at least one transaction: the
    // frontend fills in the others, which it shows as empty
    findManyByUserIdAndMonthRange: (
        userId: Transaction['userId'],
        from: Temporal.PlainYearMonth,
        to: Temporal.PlainYearMonth,
    ) => Promise<MonthlySummary[]>;
}
