import z from 'zod';

export const registrationExpiredSchema = z
    .object({
        code: z.literal('REGISTRATION_EXPIRED'),
    })
    .meta({ id: 'RegistrationExpired' });

export type RegistrationExpiredSchema = z.output<typeof registrationExpiredSchema>;
