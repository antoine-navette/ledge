import type { Db } from 'mongodb';

export const up = async (db: Db) => {
    // One pending request per email: a new one replaces the previous one
    await db.collection('passwordResets').createIndex({ email: 1 }, { unique: true }, undefined);
    // The link's token is looked up by its hash
    await db.collection('passwordResets').createIndex({ tokenHash: 1 }, { unique: true }, undefined);
    // Mongo removes each request once its expiresAt is reached, within about a minute: the entity still checks it
    await db.collection('passwordResets').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }, undefined);
};
