import type { PasswordReset } from '../entities/password-reset.js';

export interface PasswordResetRepository {
    // One pending request per email: another one already holds it
    create: (passwordReset: PasswordReset) => Promise<'PASSWORD_RESET_ALREADY_EXISTS' | null>;
    findByEmail: (email: PasswordReset['email']) => Promise<PasswordReset | null>;
    findByTokenHash: (tokenHash: PasswordReset['tokenHash']) => Promise<PasswordReset | null>;
    delete: (passwordReset: PasswordReset) => Promise<void>;
}
