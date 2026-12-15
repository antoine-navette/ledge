import type { ObjectId } from 'mongodb';

export type MongoRegistrationDocument = {
    _id: ObjectId;
    email: string;
    tokenHash: string;
    locale: 'fr-FR' | 'en-GB' | 'en-US';
    expiresAt: Date;
    createdAt: Date;
};
