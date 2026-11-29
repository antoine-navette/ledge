import type { Db } from 'mongodb';

// The value in euros becomes an amount in cents. Only the transactions still holding a value field are converted, so
// running it again changes nothing
export const up = async (db: Db) => {
    await db.collection('transactions').updateMany({ value: { $exists: true } }, [
        // $round: the product is computed in binary, so 542.42 * 100 gives 54241.99999999999
        { $set: { amount: { $round: [{ $multiply: ['$value', 100] }, 0] } } },
        { $unset: 'value' },
    ]);
};
