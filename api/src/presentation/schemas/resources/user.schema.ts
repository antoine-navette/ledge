import z from 'zod';
import { userPreferencesSchema } from '../values/user-preferences.schema.js';

export const userSchema = z
    .strictObject({
        id: z.string(),
        email: z.string(),
        preferences: userPreferencesSchema,
        createdAt: z.iso.datetime(),
        updatedAt: z.iso.datetime(),
    })
    .meta({ id: 'User' });

export type UserSchema = z.output<typeof userSchema>;
