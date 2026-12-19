import z from 'zod';

export const passwordResetSchema = z
    .strictObject({
        id: z.string(),
        email: z.string(),
        expiresAt: z.iso.datetime(),
        createdAt: z.iso.datetime(),
    })
    .meta({ id: 'PasswordReset' });

export type PasswordResetSchema = z.output<typeof passwordResetSchema>;
