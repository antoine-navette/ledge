import type { Transaction } from '../../domain/entities/transaction.js';
import type { TransactionSchema } from '../schemas/resources/transaction.schema.js';

export const TransactionPresenter = {
    toSchema: (transaction: Transaction): TransactionSchema => ({
        id: transaction.id,
        userId: transaction.userId,
        name: transaction.name,
        amount: transaction.amount,
        // Field by field, sub-objects too: nothing goes out unless written here
        kind:
            transaction.kind.type === 'expense'
                ? { type: 'expense', category: transaction.kind.category }
                : { type: transaction.kind.type },
        date: transaction.date.toString(),
        createdAt: transaction.createdAt.toISOString(),
        updatedAt: transaction.updatedAt.toISOString(),
    }),
};
