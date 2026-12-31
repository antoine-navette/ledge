import type { User } from '../../../domain/entities/user.js';
import type { Session } from '../../../domain/entities/session.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';
import type { SessionRepository } from '../../../domain/repositories/session.repository.js';
import type { PasswordHasher } from '../../../domain/ports/password-hasher.js';
import type { EmailSender } from '../../../domain/ports/email-sender.js';

export class ChangePasswordCommand {
    constructor(
        private userRepository: UserRepository,
        private sessionRepository: SessionRepository,
        private passwordHasher: PasswordHasher,
        private emailSender: EmailSender,
    ) {}

    // Takes the session and its user, which isAuthenticated already loaded: the session is the one kept
    execute = async (session: Session & { user: User }, currentPassword: string, newPassword: string) => {
        const now = new Date();

        // Asked even though signed in: a session left open, or stolen, isn't enough to take the account
        const isPasswordCorrect = await this.passwordHasher.compare(currentPassword, session.user.passwordHash);
        if (!isPasswordCorrect) return [null, 'PASSWORD_INCORRECT'] as const;

        const [user, userCode] = await session.user.changePassword(newPassword, this.passwordHasher, now);
        if (userCode) return [null, userCode] as const;
        await this.userRepository.save(user);

        // Every other device is logged out: whoever was signed in with the old password is signed in no more
        const sessions = await this.sessionRepository.findManyByUserId(user.id);
        await this.sessionRepository.deleteMany(sessions.filter((other) => other.id !== session.id));

        await this.emailSender.sendPasswordChanged(user);

        return [user, null] as const;
    };
}
