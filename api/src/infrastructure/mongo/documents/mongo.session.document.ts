import type { ObjectId } from 'mongodb';

export type MongoSessionDocument = {
    _id: ObjectId;
    userId: ObjectId;
    tokenHash: string;
    userAgent: string | null;
    persistent: boolean;
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
};
