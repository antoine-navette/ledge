import type { Db } from 'mongodb';

// Every session now says whether it is remembered. The existing ones were, in fact: they keep their month-long duration
// and their persistent cookie, rather than logging everyone out again
export const up = async (db: Db) => {
    await db.collection('sessions').updateMany({}, { $set: { persistent: true } });
};
