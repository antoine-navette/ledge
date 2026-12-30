import z from 'zod';

export const emailChangeSchema = z
    .strictObject({
        id: z.string(),
        userId: z.string(),
        // The new email, the one the link was sent to
        email: z.string(),
        expiresAt: z.iso.datetime(),
        createdAt: z.iso.datetime(),
    })
    .meta({ id: 'EmailChange' });

export type EmailChangeSchema = z.output<typeof emailChangeSchema>;
