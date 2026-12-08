import type { ObjectId } from 'mongodb';
import type { MongoCalendarDateDocument } from './mongo.calendar-date.document.js';

export type MongoTransactionDocument = {
    _id: ObjectId;
    userId: ObjectId;
    name: string;
    amount: number;
    // A subdocument, replaced as a whole on each save: an income that was an expense loses its category with it
    kind: { type: 'income' } | { type: 'expense'; category: 'need' | 'want' } | { type: 'investment' };
    date: MongoCalendarDateDocument;
    createdAt: Date;
    updatedAt: Date;
};
