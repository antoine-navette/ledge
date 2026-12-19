import z from 'zod';

export const registrationCooldownActiveSchema = z
    .strictObject({
        code: z.literal('REGISTRATION_COOLDOWN_ACTIVE'),
    })
    .meta({ id: 'RegistrationCooldownActive' });

export type RegistrationCooldownActiveSchema = z.output<typeof registrationCooldownActiveSchema>;
