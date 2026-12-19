import z from 'zod';

// Sent and returned as a whole: only an expense has a category field, so one sent with an income or an investment is an
// unknown key, dropped like any other
export const transactionKindSchema = z
    .discriminatedUnion('type', [
        z.object({ type: z.literal('income') }),
        z.object({ type: z.literal('expense'), category: z.enum(['need', 'want']) }),
        z.object({ type: z.literal('investment') }),
    ])
    .meta({ id: 'TransactionKind' });
