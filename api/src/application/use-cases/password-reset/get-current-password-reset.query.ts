import type { PasswordResetRepository } from '../../../domain/repositories/password-reset.repository.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';

// The password reset a link leads to, so that its page can show the email, or tell right away that the link can't be
// used anymore, before a password is typed for nothing
export class GetCurrentPasswordResetQuery {
    constructor(
        private passwordResetRepository: PasswordResetRepository,
        private tokenHasher: TokenHasher,
    ) {}

    execute = async (token: string) => {
        const now = new Date();

        const passwordReset = await this.passwordResetRepository.findByTokenHash(this.tokenHasher.hash(token));
        if (!passwordReset) return [null, 'PASSWORD_RESET_NOT_FOUND'] as const;
        // Tested here rather than through complete(), which also changes the password: the two checks may diverge
        if (passwordReset.expiresAt < now) return [null, 'PASSWORD_RESET_EXPIRED'] as const;

        return [passwordReset, null] as const;
    };
}
