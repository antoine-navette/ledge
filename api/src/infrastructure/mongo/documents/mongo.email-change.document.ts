import type { ObjectId } from 'mongodb';

export type MongoEmailChangeDocument = {
    _id: ObjectId;
    userId: ObjectId;
    email: string;
    tokenHash: string;
    expiresAt: Date;
    createdAt: Date;
};
