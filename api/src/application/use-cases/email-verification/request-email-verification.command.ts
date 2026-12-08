import { User } from '../../../domain/entities/user.js';
import type { EmailSender } from '../../../domain/ports/email-sender.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';
import type { TokenGenerator } from '../../../domain/ports/token-generator.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';

export class RequestEmailVerificationCommand {
    constructor(
        private userRepository: UserRepository,
        private emailSender: EmailSender,
        private tokenGenerator: TokenGenerator,
        private tokenHasher: TokenHasher,
    ) {}

    // Takes the User rather than its id, like LogoutCommand takes the Session: isAuthenticated already loaded it
    execute = async (user: User) => {
        const now = new Date();

        const token = this.tokenGenerator.generate(User.EMAIL_VERIFICATION_TOKEN_LENGTH);

        const [updated, code] = user.requestEmailVerification(token, this.tokenHasher, now);
        if (code) return [null, code] as const;

        await this.userRepository.save(updated);

        await this.emailSender.sendEmailVerification(updated, token);

        return [updated, null] as const;
    };
}
