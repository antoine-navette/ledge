import z from 'zod';

export const registrationNotFoundSchema = z
    .strictObject({
        code: z.literal('REGISTRATION_NOT_FOUND'),
    })
    .meta({ id: 'RegistrationNotFound' });

export type RegistrationNotFoundSchema = z.output<typeof registrationNotFoundSchema>;
