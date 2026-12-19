import type { PasswordReset } from '../entities/password-reset.js';

export interface PasswordResetRepository {
    // A request made at the same time for the same email already took its place: the previous one is always deleted
    // first, so only a concurrent request gets there
    create: (passwordReset: PasswordReset) => Promise<'PASSWORD_RESET_COOLDOWN_ACTIVE' | null>;
    findByEmail: (email: PasswordReset['email']) => Promise<PasswordReset | null>;
    findByTokenHash: (tokenHash: PasswordReset['tokenHash']) => Promise<PasswordReset | null>;
    delete: (passwordReset: PasswordReset) => Promise<void>;
}
