import z from 'zod';

export const sessionNotFoundSchema = z
    .strictObject({
        code: z.literal('SESSION_NOT_FOUND'),
    })
    .meta({ id: 'SessionNotFound' });

export type SessionNotFoundSchema = z.output<typeof sessionNotFoundSchema>;
