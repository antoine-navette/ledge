import z from 'zod';
import { transactionKindSchema } from '../values/transaction-kind.schema.js';

export const transactionSchema = z
    .strictObject({
        id: z.string(),
        userId: z.string(),
        name: z.string(),
        amount: z.int(),
        kind: transactionKindSchema,
        date: z.iso.date(),
        createdAt: z.iso.datetime(),
        updatedAt: z.iso.datetime(),
    })
    .meta({ id: 'Transaction' });

export type TransactionSchema = z.output<typeof transactionSchema>;
