import type { CalendarDate } from '../value-objects/CalendarDate.ts';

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
    date: CalendarDate;
    createdAt: Date;
    updatedAt: Date;
}>;
