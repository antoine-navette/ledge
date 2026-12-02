import type { Db } from 'mongodb';

// Existing users get the defaults: en-GB and the euro. Only the users without preferences are updated, so running it
// again changes nothing
export const up = async (db: Db) => {
    await db
        .collection('users')
        .updateMany(
            { preferences: { $exists: false } },
            { $set: { preferences: { locale: 'en-GB', currency: 'EUR' } } },
        );
};
