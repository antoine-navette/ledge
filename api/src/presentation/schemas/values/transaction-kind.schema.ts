import z from 'zod';

// Sent and returned as a whole: only an expense has a category field, so one sent with an income or an investment is an
// unknown key, refused like any other
export const transactionKindSchema = z
    .discriminatedUnion('type', [
        z.strictObject({ type: z.literal('income') }),
        z.strictObject({ type: z.literal('expense'), category: z.enum(['need', 'want']) }),
        z.strictObject({ type: z.literal('investment') }),
    ])
    .meta({ id: 'TransactionKind' });
