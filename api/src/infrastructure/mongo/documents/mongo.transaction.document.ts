import type { ObjectId } from 'mongodb';

export type MongoTransactionDocument = {
    _id: ObjectId;
    userId: ObjectId;
    name: string;
    amount: number;
    // A subdocument, replaced as a whole on each save: an income that was an expense loses its category with it
    kind: { type: 'income' } | { type: 'expense'; category: 'need' | 'want' } | { type: 'investment' };
    // An ISO date, "2026-12-07": sorted as a string, it is also sorted by date, so a month is a range of strings
    date: string;
    createdAt: Date;
    updatedAt: Date;
};
