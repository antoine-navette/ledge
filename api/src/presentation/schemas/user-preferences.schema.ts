import z from 'zod';

// Sent and returned as a whole, like the entity replaces them
export const userPreferencesSchema = z
    .object({
        locale: z.enum(['fr-FR', 'en-GB', 'en-US']),
        currency: z.enum(['EUR', 'USD', 'GBP', 'CHF']),
    })
    .meta({ id: 'UserPreferences' });
