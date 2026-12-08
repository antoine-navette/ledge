import type { User } from '../../../domain/entities/user.js';
import { Transaction } from '../../../domain/entities/transaction.js';
import type { MongoTransactionDocument } from '../documents/mongo.transaction.document.js';
import { ObjectId } from 'mongodb';

export const MongoTransactionMapper = {
    toInfrastructure: (transaction: Transaction): MongoTransactionDocument => ({
        _id: new ObjectId(transaction.id),
        userId: new ObjectId(transaction.userId),
        name: transaction.name,
        amount: transaction.amount,
        kind:
            transaction.kind.type === 'expense'
                ? { type: 'expense', category: transaction.kind.category }
                : { type: transaction.kind.type },
        date: transaction.date.toString(),
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
    }),

    toDomain: (document: MongoTransactionDocument): Transaction =>
        Transaction.reconstitute(
            document._id.toString() as Transaction['id'],
            document.userId.toString() as User['id'],
            document.name,
            document.amount,
            document.kind.type === 'expense'
                ? { type: 'expense', category: document.kind.category }
                : { type: document.kind.type },
            Temporal.PlainDate.from(document.date),
            document.createdAt,
            document.updatedAt,
        ),
};
