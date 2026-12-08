export type TransactionCategory = 'need' | 'want';

export type Transaction = Readonly<{
    id: string;
    userId: string;
    name: string;
    // In cents, as the API stores it: only converted when typed and when displayed
    amount: number;
    // Income, expense or investment, with what only applies to each: only an expense has a category. An investment isn't
    // an expense: the money is still owned, so it never counts as spent
    kind:
        | { readonly type: 'income' }
        | { readonly type: 'expense'; readonly category: TransactionCategory }
        | { readonly type: 'investment' };
    // A day of the calendar, without time nor time zone, like in the API
    date: Temporal.PlainDate;
    createdAt: Date;
    updatedAt: Date;
}>;

// The first year a transaction can be dated, as in the API. The last one is the current year: nothing in the future
const MIN_YEAR = 1970;

// The rules on the dates of transactions, which decide what can be browsed and chosen. Today is read in local time, which
// is the user's
export const Transaction = {
    isSelectableYear: (year: number) => year >= MIN_YEAR && year <= Temporal.Now.plainDateISO().year,

    // Within the browsable years, and not in the future
    isSelectableMonth: (month: Temporal.PlainYearMonth) =>
        Transaction.isSelectableYear(month.year) &&
        Temporal.PlainYearMonth.compare(month, Temporal.Now.plainDateISO().toPlainYearMonth()) <= 0,

    // Today in the current month, the last day of the month otherwise
    lastSelectableDay: (month: Temporal.PlainYearMonth) => {
        const today = Temporal.Now.plainDateISO();
        return month.equals(today.toPlainYearMonth()) ? today.day : month.daysInMonth;
    },
};
