import type { PasswordResetRepository } from '../../../domain/repositories/password-reset.repository.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';
import type { SessionRepository } from '../../../domain/repositories/session.repository.js';
import type { PasswordHasher } from '../../../domain/ports/password-hasher.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';
import type { EmailSender } from '../../../domain/ports/email-sender.js';

// Changes the password of the account holding the request's email, once the link is followed. Doesn't sign in: the
// login stays the one way in, so that what it asks (a second factor, later) can't be skipped through a reset
export class CompletePasswordResetCommand {
    constructor(
        private passwordResetRepository: PasswordResetRepository,
        private userRepository: UserRepository,
        private sessionRepository: SessionRepository,
        private passwordHasher: PasswordHasher,
        private tokenHasher: TokenHasher,
        private emailSender: EmailSender,
    ) {}

    execute = async (token: string, password: string) => {
        const now = new Date();

        // Found by its token's hash: finding it is what proves the caller got the link
        const passwordReset = await this.passwordResetRepository.findByTokenHash(this.tokenHasher.hash(token));
        if (!passwordReset) return [null, 'PASSWORD_RESET_NOT_FOUND'] as const;

        // The account holding the email now: none if it changed its email since, as if the link didn't exist
        const previous = await this.userRepository.findByEmail(passwordReset.email);
        if (!previous) return [null, 'PASSWORD_RESET_NOT_FOUND'] as const;

        // Kept when the password is refused, so that another one can be tried with the same link
        const [user, userCode] = await passwordReset.complete(previous, password, this.passwordHasher, now);
        if (userCode) return [null, userCode] as const;
        await this.userRepository.save(user);

        // Used once: the password is chosen
        await this.passwordResetRepository.delete(passwordReset);

        // Every device is logged out, this one included: whoever was signed in with the old password is signed in no
        // more
        const sessions = await this.sessionRepository.findManyByUserId(user.id);
        await this.sessionRepository.deleteMany(sessions);

        await this.emailSender.sendPasswordChanged(user);

        return [user, null] as const;
    };
}
