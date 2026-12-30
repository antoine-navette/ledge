import type { EmailChange } from '../../domain/entities/email-change.js';
import type { EmailChangeSchema } from '../schemas/resources/email-change.schema.js';

export const EmailChangePresenter = {
    // Everything but the token's hash
    toSchema: (emailChange: EmailChange): EmailChangeSchema => ({
        id: emailChange.id,
        userId: emailChange.userId,
        email: emailChange.email.toString(),
        expiresAt: emailChange.expiresAt.toISOString(),
        createdAt: emailChange.createdAt.toISOString(),
    }),
};
