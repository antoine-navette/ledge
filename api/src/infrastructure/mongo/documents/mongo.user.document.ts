import type { ObjectId } from 'mongodb';

export type MongoUserDocument = {
    _id: ObjectId;
    email: string;
    passwordHash: string;
    isEmailVerified: boolean;
    emailVerification: {
        tokenHash: string;
        expiresAt: Date;
        createdAt: Date;
    } | null;
    // A subdocument, replaced as a whole on each save
    preferences: {
        locale: 'fr-FR' | 'en-GB' | 'en-US';
        currency: 'EUR' | 'USD' | 'GBP' | 'CHF';
    };
    createdAt: Date;
    updatedAt: Date;
};
