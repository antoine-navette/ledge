import type { Email } from '../../../domain/value-objects/email.js';
import type { User } from '../../../domain/entities/user.js';
import { EmailChange } from '../../../domain/entities/email-change.js';
import type { EmailChangeRepository } from '../../../domain/repositories/email-change.repository.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';
import type { PasswordHasher } from '../../../domain/ports/password-hasher.js';
import type { EmailSender } from '../../../domain/ports/email-sender.js';
import type { IdGenerator } from '../../../domain/ports/id-generator.js';
import type { TokenGenerator } from '../../../domain/ports/token-generator.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';

// Answers the same whether another account already uses the new email or not, so that the form never tells which
// emails are used, even to whoever is signed in: the request is stored and an email is sent either way, only its
// content differs
export class RequestEmailChangeCommand {
    constructor(
        private emailChangeRepository: EmailChangeRepository,
        private userRepository: UserRepository,
        private passwordHasher: PasswordHasher,
        private emailSender: EmailSender,
        private idGenerator: IdGenerator,
        private tokenGenerator: TokenGenerator,
        private tokenHasher: TokenHasher,
    ) {}

    // Takes the user that isAuthenticated already loaded
    execute = async (user: User, email: Email, currentPassword: string) => {
        const now = new Date();

        // Asked even though signed in, like for a password change: whoever controls the email controls the account, as
        // a password reset is sent there
        const isPasswordCorrect = await this.passwordHasher.compare(currentPassword, user.passwordHash);
        if (!isPasswordCorrect) return 'PASSWORD_INCORRECT' as const;

        const [previous, holder] = await Promise.all([
            this.emailChangeRepository.findByUserId(user.id),
            this.userRepository.findByEmail(email),
        ]);

        // Generated even when the email has an account, where it is never sent: the request is the same, so is its
        // cooldown
        const token = this.tokenGenerator.generate(EmailChange.TOKEN_LENGTH);

        const [emailChange, code] = EmailChange.create(
            this.idGenerator.generate() as EmailChange['id'],
            user,
            email,
            token,
            this.tokenHasher,
            previous,
            now,
        );
        if (code) return code;

        if (previous) await this.emailChangeRepository.delete(previous);
        const createCode = await this.emailChangeRepository.create(emailChange);
        // The previous request was just deleted: only one made at the same time can hold its place, so this one came
        // too soon. A table rather than a plain return, so that a new code from the repository fails to compile here
        // instead of passing for a cooldown
        if (createCode) return ({ EMAIL_CHANGE_ALREADY_EXISTS: 'EMAIL_CHANGE_COOLDOWN_ACTIVE' } as const)[createCode];

        if (holder) {
            await this.emailSender.sendEmailAlreadyInUse(holder);
        } else {
            await this.emailSender.sendEmailChange(Object.assign(emailChange, { token }), user);
        }

        return null;
    };
}
