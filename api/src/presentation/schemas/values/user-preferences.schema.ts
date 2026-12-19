import z from 'zod';
import { localeSchema } from './locale.schema.js';

// Sent and returned as a whole, like the entity replaces them
export const userPreferencesSchema = z
    .strictObject({
        locale: localeSchema,
        currency: z.enum(['EUR', 'USD', 'GBP', 'CHF']),
    })
    .meta({ id: 'UserPreferences' });
