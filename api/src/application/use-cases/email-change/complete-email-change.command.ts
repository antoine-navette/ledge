import type { EmailChangeRepository } from '../../../domain/repositories/email-change.repository.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';
import type { EmailSender } from '../../../domain/ports/email-sender.js';

// Moves the account to its new email once the link is followed: the link proves control of it, the password was
// checked when asking. Signed in or not, from any device: the token is enough, like for a password reset. Sessions are
// kept: no access changes with the email, and if the change wasn't the owner's, logging everyone out would mostly log
// the owner out
export class CompleteEmailChangeCommand {
    constructor(
        private emailChangeRepository: EmailChangeRepository,
        private userRepository: UserRepository,
        private tokenHasher: TokenHasher,
        private emailSender: EmailSender,
    ) {}

    execute = async (token: string) => {
        const now = new Date();

        // Found by its token's hash: finding it is what proves the caller got the link
        const emailChange = await this.emailChangeRepository.findByTokenHash(this.tokenHasher.hash(token));
        if (!emailChange) return [null, 'EMAIL_CHANGE_NOT_FOUND'] as const;

        const previous = await this.userRepository.findById(emailChange.userId);
        if (!previous) return [null, 'USER_NOT_FOUND'] as const;

        const [user, userCode] = emailChange.complete(previous, now);
        if (userCode) return [null, userCode] as const;
        // Checked by the unique index on save: another account may have taken this email since the request
        const saveCode = await this.userRepository.save(user);
        if (saveCode) return [null, saveCode] as const;

        // Used once: the email is changed
        await this.emailChangeRepository.delete(emailChange);

        // To the old email, so that its owner learns it if it wasn't them: a reset would go to the new one now
        await this.emailSender.sendEmailChanged(user, previous.email);

        return [Object.assign(emailChange, { user }), null] as const;
    };
}
