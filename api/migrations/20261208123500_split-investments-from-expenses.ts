import type { Db } from 'mongodb';

// Investments become a type of their own instead of a category of expenses: { type: 'investment' }, with no category.
// The match is certain, so everything is converted. Only the expenses still in the investment category are, so running
// it again changes nothing
export const up = async (db: Db) => {
    await db
        .collection('transactions')
        .updateMany(
            { 'kind.type': 'expense', 'kind.category': 'investment' },
            { $set: { kind: { type: 'investment' } } },
        );
};
