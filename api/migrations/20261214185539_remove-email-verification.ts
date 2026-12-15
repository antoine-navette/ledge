import type { Db } from 'mongodb';

// An account is only created once its email is proven, through a registration's link: the email verification goes away.
// The existing accounts are kept as they are, considered verified
export const up = async (db: Db) => {
    if (await db.collection('users').indexExists('emailVerification.tokenHash_1')) {
        await db.collection('users').dropIndex('emailVerification.tokenHash_1');
    }
    await db.collection('users').updateMany({}, { $unset: { isEmailVerified: '', emailVerification: '' } });
};
