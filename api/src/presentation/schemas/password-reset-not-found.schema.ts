import z from 'zod';

export const passwordResetNotFoundSchema = z
    .object({
        code: z.literal('PASSWORD_RESET_NOT_FOUND'),
    })
    .meta({ id: 'PasswordResetNotFound' });

export type PasswordResetNotFoundSchema = z.output<typeof passwordResetNotFoundSchema>;
