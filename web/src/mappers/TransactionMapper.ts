import type { components } from '../../types.gen.ts';
import type { Transaction } from '../entities/Transaction.ts';

export const TransactionMapper = {
    toEntity: (schema: components['schemas']['Transaction']): Transaction => ({
        id: schema.id,
        userId: schema.userId,
        name: schema.name,
        amount: schema.amount,
        kind:
            schema.kind.type === 'expense'
                ? { type: 'expense', category: schema.kind.category }
                : { type: schema.kind.type },
        date: Temporal.PlainDate.from(schema.date),
        createdAt: new Date(schema.createdAt),
        updatedAt: new Date(schema.updatedAt),
    }),
};
