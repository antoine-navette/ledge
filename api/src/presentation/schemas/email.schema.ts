import z from 'zod';
import { Email } from '../../domain/value-objects/email.js';

// Read as an Email: an invalid one is a 400, as it isn't an email at all. Checked with Email.isValid rather than
// z.email(), whose rule differs: an email it accepts could make the constructor throw
export const emailSchema = z
    .string()
    .refine(Email.isValid)
    .transform((value) => new Email(value))
    .meta({ id: 'Email', description: 'Lowercase, without whitespace, of the form local@domain.tld' });
