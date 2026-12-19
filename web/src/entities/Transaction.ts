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

// The rules of transactions, as in the API, which stays the reference: checked before sending, so that a refused field
// gets its own message. Those on the dates decide what can be browsed and chosen, today being read in local time, which
// is the user's
export const Transaction = {
    // A limit of the field, which stops the typing beyond it: it can't be exceeded, so it needs no message. The amount's
    // maximum is kept by the form's input filter, which only takes 9 digits before the separator
    NAME_MAX_LENGTH: 99,

    // Already trimmed, as it is sent
    validateName: (name: string) => (name === '' ? ('TRANSACTION_NAME_REQUIRED' as const) : null),

    // In cents, null when nothing is typed
    validateAmount: (amount: number | null) => {
        if (amount === null) return 'TRANSACTION_AMOUNT_REQUIRED' as const;
        // NaN too, for a separator typed alone (",")
        if (Number.isNaN(amount) || amount < 1) return 'TRANSACTION_AMOUNT_TOO_SMALL' as const;
        return null;
    },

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
