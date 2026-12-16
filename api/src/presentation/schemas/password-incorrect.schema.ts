import z from 'zod';

export const passwordIncorrectSchema = z
    .object({
        code: z.literal('PASSWORD_INCORRECT'),
    })
    .meta({ id: 'PasswordIncorrect' });

export type PasswordIncorrectSchema = z.output<typeof passwordIncorrectSchema>;
