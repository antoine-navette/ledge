import z from 'zod';

export const emailChangeExpiredSchema = z
    .strictObject({
        code: z.literal('EMAIL_CHANGE_EXPIRED'),
    })
    .meta({ id: 'EmailChangeExpired' });

export type EmailChangeExpiredSchema = z.output<typeof emailChangeExpiredSchema>;
