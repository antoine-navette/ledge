import type { Db } from 'mongodb';

// The sessions are now found by their user, to log out every other device when the password changes
export const up = async (db: Db) => {
    await db.collection('sessions').createIndex({ userId: 1 });
};
