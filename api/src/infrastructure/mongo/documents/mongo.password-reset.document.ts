import type { ObjectId } from 'mongodb';

export type MongoPasswordResetDocument = {
    _id: ObjectId;
    email: string;
    tokenHash: string;
    expiresAt: Date;
    createdAt: Date;
};
