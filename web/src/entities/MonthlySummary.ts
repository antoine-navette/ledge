// The totals of one month, in cents, as the API sums them up: only the months with at least one transaction are sent.
// Expenses are split by category, investments stay apart, since they aren't spent
export type MonthlySummary = Readonly<{
    month: Temporal.PlainYearMonth;
    incomes: number;
    needs: number;
    wants: number;
    investments: number;
}>;

export const MonthlySummary = {
    // Investments aren't spent, so they don't lower it: the money is still owned. Takes any totals, a month's or a
    // period's
    savings: (totals: Pick<MonthlySummary, 'incomes' | 'needs' | 'wants'>) =>
        totals.incomes - totals.needs - totals.wants,

    // The totals of several months at once
    total: (summaries: MonthlySummary[]) =>
        summaries.reduce(
            (acc, summary) => ({
                incomes: acc.incomes + summary.incomes,
                needs: acc.needs + summary.needs,
                wants: acc.wants + summary.wants,
                investments: acc.investments + summary.investments,
            }),
            { incomes: 0, needs: 0, wants: 0, investments: 0 },
        ),

    // Every month from one to the other, both included, with its summary, or null when it had no transaction: the API
    // only sends the months with at least one
    withEmptyMonths: (summaries: MonthlySummary[], from: Temporal.PlainYearMonth, to: Temporal.PlainYearMonth) => {
        const months: { month: Temporal.PlainYearMonth; summary: MonthlySummary | null }[] = [];
        for (let month = from; Temporal.PlainYearMonth.compare(month, to) <= 0; month = month.add({ months: 1 })) {
            months.push({ month, summary: summaries.find((summary) => summary.month.equals(month)) ?? null });
        }
        return months;
    },
};
