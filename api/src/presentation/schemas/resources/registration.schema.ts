import z from 'zod';
import { localeSchema } from '../values/locale.schema.js';

export const registrationSchema = z
    .strictObject({
        id: z.string(),
        email: z.string(),
        locale: localeSchema,
        expiresAt: z.iso.datetime(),
        createdAt: z.iso.datetime(),
    })
    .meta({ id: 'Registration' });

export type RegistrationSchema = z.output<typeof registrationSchema>;
