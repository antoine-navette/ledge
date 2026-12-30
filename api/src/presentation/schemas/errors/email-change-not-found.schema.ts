import z from 'zod';

export const emailChangeNotFoundSchema = z
    .strictObject({
        code: z.literal('EMAIL_CHANGE_NOT_FOUND'),
    })
    .meta({ id: 'EmailChangeNotFound' });

export type EmailChangeNotFoundSchema = z.output<typeof emailChangeNotFoundSchema>;
