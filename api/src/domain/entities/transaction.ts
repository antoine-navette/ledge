import type { User } from './user.js';

export class Transaction {
    // Never set at runtime: only makes the class nominal, so a plain object can't be passed off as a Transaction without
    // going through its factories
    declare private readonly brand: 'Transaction';

    private constructor(
        // Branded: an ID of another entity, or any string, can't be passed off as this one
        public readonly id: string & { readonly __brand: 'TransactionId' },
        public readonly userId: User['id'],
        public readonly name: string,
        // In cents, to keep amounts exact: decimals can't all be stored exactly in binary (542.42 * 100 is
        // 54241.99999999999)
        public readonly amount: number,
        // Income, expense or investment, with what only applies to each: only an expense has a category, the others
        // have no field for it. Always set and replaced as a whole, so the type and the category can never disagree. An
        // investment isn't an expense: the money changes form but is still owned, so it never counts as spent
        public readonly kind:
            | { readonly type: 'income' }
            | { readonly type: 'expense'; readonly category: 'need' | 'want' }
            | { readonly type: 'investment' },
        // A day of the calendar, without time nor time zone: the same day wherever it is read
        public readonly date: Temporal.PlainDate,
        public readonly createdAt: Date,
        public readonly updatedAt: Date,
    ) {}

    static create = (
        id: Transaction['id'],
        userId: User['id'],
        name: string,
        amount: number,
        kind: Transaction['kind'],
        date: Temporal.PlainDate,
        now: Date,
    ) => {
        const code = Transaction.validate(name, amount, date, now);
        if (code) return [null, code] as const;

        return [new Transaction(id, userId, name, amount, kind, date, now, now), null] as const;
    };

    update = (name: string, amount: number, kind: Transaction['kind'], date: Temporal.PlainDate, now: Date) => {
        const code = Transaction.validate(name, amount, date, now);
        if (code) return [null, code] as const;

        return [new Transaction(this.id, this.userId, name, amount, kind, date, this.createdAt, now), null] as const;
    };

    private static validate = (name: string, amount: number, date: Temporal.PlainDate, now: Date) => {
        // Strict on purpose: the name must already be trimmed, it is stored exactly as sent
        if (name !== name.trim() || name.length < 1 || name.length > 99) {
            return 'TRANSACTION_NAME_INVALID' as const;
        }

        // From 0.01 to 999,999,999.99. Number.isInteger also rules out NaN and infinities
        if (!Number.isInteger(amount) || amount < 1 || amount > 99_999_999_999) {
            return 'TRANSACTION_AMOUNT_INVALID' as const;
        }

        // From 1970 to today, where today is taken as tomorrow in UTC: the user may already be on the next day (up to
        // UTC+14), so today in UTC would refuse a transaction made just after midnight in France. A future date may then
        // pass one day early, which is harmless. Only in the ISO calendar: another one (Japanese, Hebrew…) would number
        // its years and months differently, and break the grouping by month
        const tomorrow = now.toTemporalInstant().toZonedDateTimeISO('UTC').toPlainDate().add({ days: 1 });
        if (date.calendarId !== 'iso8601' || date.year < 1970 || Temporal.PlainDate.compare(date, tomorrow) > 0) {
            return 'TRANSACTION_DATE_INVALID' as const;
        }

        return null;
    };

    static reconstitute = (
        id: Transaction['id'],
        userId: User['id'],
        name: string,
        amount: number,
        kind: Transaction['kind'],
        date: Temporal.PlainDate,
        createdAt: Date,
        updatedAt: Date,
    ) => {
        return new Transaction(id, userId, name, amount, kind, date, createdAt, updatedAt);
    };
}
