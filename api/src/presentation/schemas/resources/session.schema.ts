import z from 'zod';

export const sessionSchema = z
    .strictObject({
        id: z.string(),
        userId: z.string(),
        userAgent: z.string().nullable(),
        persistent: z.boolean(),
        expiresAt: z.iso.datetime(),
        createdAt: z.iso.datetime(),
        updatedAt: z.iso.datetime(),
    })
    .meta({ id: 'Session' });

export type SessionSchema = z.output<typeof sessionSchema>;
