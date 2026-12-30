import z from 'zod';

export const emailChangeCooldownActiveSchema = z
    .strictObject({
        code: z.literal('EMAIL_CHANGE_COOLDOWN_ACTIVE'),
    })
    .meta({ id: 'EmailChangeCooldownActive' });

export type EmailChangeCooldownActiveSchema = z.output<typeof emailChangeCooldownActiveSchema>;
