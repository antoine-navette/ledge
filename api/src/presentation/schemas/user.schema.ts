import z from 'zod';
import { userPreferencesSchema } from './user-preferences.schema.js';

export const userSchema = z
    .object({
        id: z.string(),
        email: z.string(),
        isEmailVerified: z.boolean(),
        preferences: userPreferencesSchema,
        createdAt: z.iso.datetime(),
        updatedAt: z.iso.datetime(),
    })
    .meta({ id: 'User' });

export type UserSchema = z.output<typeof userSchema>;
