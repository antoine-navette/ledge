import z from 'zod';

export const forbiddenSchema = z
    .strictObject({
        code: z.literal('FORBIDDEN'),
    })
    .meta({ id: 'Forbidden' });

export type ForbiddenSchema = z.output<typeof forbiddenSchema>;
