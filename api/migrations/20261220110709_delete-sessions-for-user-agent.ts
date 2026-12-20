import type { Db } from 'mongodb';

// Every session now keeps the User-Agent of the browser that logged in. The existing ones never kept it, and in use they
// never expire, so they are removed rather than left as unknown devices for good: logging in again is enough
export const up = async (db: Db) => {
    await db.collection('sessions').deleteMany({});
};
