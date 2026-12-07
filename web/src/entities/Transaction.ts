import type { CalendarDate } from '../value-objects/CalendarDate.ts';

export type TransactionCategory = 'need' | 'want' | 'investment';

export type Transaction = Readonly<{
    id: string;
    userId: string;
    name: string;
    // In cents, as the API stores it: only converted when typed and when displayed
    amount: number;
    // Income or expense, with what only applies to each: an income has no category
    kind: { readonly type: 'income' } | { readonly type: 'expense'; readonly category: TransactionCategory };
    date: CalendarDate;
    createdAt: Date;
    updatedAt: Date;
}>;
