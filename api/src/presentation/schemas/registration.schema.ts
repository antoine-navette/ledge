import z from 'zod';
import { userPreferencesSchema } from './user-preferences.schema.js';

export const registrationSchema = z
    .object({
        id: z.string(),
        email: z.string(),
        locale: userPreferencesSchema.shape.locale,
        expiresAt: z.iso.datetime(),
        createdAt: z.iso.datetime(),
    })
    .meta({ id: 'Registration' });

export type RegistrationSchema = z.output<typeof registrationSchema>;
