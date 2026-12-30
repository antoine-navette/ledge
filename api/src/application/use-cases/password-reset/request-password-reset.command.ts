import type { Email } from '../../../domain/value-objects/email.js';
import type { User } from '../../../domain/entities/user.js';
import { PasswordReset } from '../../../domain/entities/password-reset.js';
import type { PasswordResetRepository } from '../../../domain/repositories/password-reset.repository.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';
import type { EmailSender } from '../../../domain/ports/email-sender.js';
import type { IdGenerator } from '../../../domain/ports/id-generator.js';
import type { TokenGenerator } from '../../../domain/ports/token-generator.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';

// Answers the same whether the email has an account or not, so that the form never tells which emails are used: the
// request is stored and an email is sent either way, only its content differs
export class RequestPasswordResetCommand {
    constructor(
        private passwordResetRepository: PasswordResetRepository,
        private userRepository: UserRepository,
        private emailSender: EmailSender,
        private idGenerator: IdGenerator,
        private tokenGenerator: TokenGenerator,
        private tokenHasher: TokenHasher,
    ) {}

    // The browser's locale, for the email sent when no account uses the address: an account's own is used otherwise
    execute = async (email: Email, locale: User['preferences']['locale']) => {
        const now = new Date();

        const [previous, user] = await Promise.all([
            this.passwordResetRepository.findByEmail(email),
            this.userRepository.findByEmail(email),
        ]);

        // Generated even when the email has no account, where it is never sent: the request is the same, so is its
        // cooldown
        const token = this.tokenGenerator.generate(PasswordReset.TOKEN_LENGTH);

        const [passwordReset, code] = PasswordReset.create(
            this.idGenerator.generate() as PasswordReset['id'],
            email,
            token,
            this.tokenHasher,
            previous,
            now,
        );
        if (code) return code;

        if (previous) await this.passwordResetRepository.delete(previous);
        const createCode = await this.passwordResetRepository.create(passwordReset);
        // The previous request was just deleted: only one made at the same time can hold its place, so this one came
        // too soon. A table rather than a plain return, so that a new code from the repository fails to compile here
        // instead of passing for a cooldown
        if (createCode)
            return ({ PASSWORD_RESET_ALREADY_EXISTS: 'PASSWORD_RESET_COOLDOWN_ACTIVE' } as const)[createCode];

        if (user) {
            await this.emailSender.sendPasswordReset(Object.assign(passwordReset, { token }), user);
        } else {
            await this.emailSender.sendAccountNotFound(email, locale);
        }

        return null;
    };
}
