import type { PasswordReset } from '../../domain/entities/password-reset.js';
import type { PasswordResetSchema } from '../schemas/resources/password-reset.schema.js';

export const PasswordResetPresenter = {
    // Everything but the token's hash
    toSchema: (passwordReset: PasswordReset): PasswordResetSchema => ({
        id: passwordReset.id,
        email: passwordReset.email.toString(),
        expiresAt: passwordReset.expiresAt.toISOString(),
        createdAt: passwordReset.createdAt.toISOString(),
    }),
};
