// The totals of one month, in cents, as the API sums them up: only the months with at least one transaction are sent.
// Expenses are split by category, investments stay apart, since they aren't spent
export type MonthlySummary = Readonly<{
    month: Temporal.PlainYearMonth;
    incomes: number;
    needs: number;
    wants: number;
    investments: number;
}>;
