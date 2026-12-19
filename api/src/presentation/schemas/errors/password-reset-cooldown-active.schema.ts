import z from 'zod';

export const passwordResetCooldownActiveSchema = z
    .strictObject({
        code: z.literal('PASSWORD_RESET_COOLDOWN_ACTIVE'),
    })
    .meta({ id: 'PasswordResetCooldownActive' });

export type PasswordResetCooldownActiveSchema = z.output<typeof passwordResetCooldownActiveSchema>;
