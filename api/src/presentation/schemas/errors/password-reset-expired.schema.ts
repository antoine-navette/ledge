import z from 'zod';

export const passwordResetExpiredSchema = z
    .strictObject({
        code: z.literal('PASSWORD_RESET_EXPIRED'),
    })
    .meta({ id: 'PasswordResetExpired' });

export type PasswordResetExpiredSchema = z.output<typeof passwordResetExpiredSchema>;
