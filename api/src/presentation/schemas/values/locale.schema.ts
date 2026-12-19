import z from 'zod';

// The languages and formats the app is offered in: a user's preference, and the language of the emails sent before an
// account exists
export const localeSchema = z.enum(['fr-FR', 'en-GB', 'en-US']).meta({ id: 'Locale' });
