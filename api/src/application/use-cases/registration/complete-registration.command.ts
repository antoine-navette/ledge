import type { RegistrationRepository } from '../../../domain/repositories/registration.repository.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';
import type { SessionRepository } from '../../../domain/repositories/session.repository.js';
import type { PasswordHasher } from '../../../domain/ports/password-hasher.js';
import type { IdGenerator } from '../../../domain/ports/id-generator.js';
import type { TokenGenerator } from '../../../domain/ports/token-generator.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';
import type { User } from '../../../domain/entities/user.js';
import { Session } from '../../../domain/entities/session.js';

// Creates the account with the password chosen once the link is followed, then signs it in: the link already proved the
// email is the user's
export class CompleteRegistrationCommand {
    constructor(
        private registrationRepository: RegistrationRepository,
        private userRepository: UserRepository,
        private sessionRepository: SessionRepository,
        private passwordHasher: PasswordHasher,
        private idGenerator: IdGenerator,
        private tokenGenerator: TokenGenerator,
        private tokenHasher: TokenHasher,
    ) {}

    execute = async (token: string, password: string, userAgent: string | null) => {
        const now = new Date();

        // Found by its token's hash: finding it is what proves the caller got the link
        const registration = await this.registrationRepository.findByTokenHash(this.tokenHasher.hash(token));
        if (!registration) return [null, 'REGISTRATION_NOT_FOUND'] as const;

        // Kept when the password is refused, so that another one can be tried with the same link
        const [user, userCode] = await registration.complete(
            this.idGenerator.generate() as User['id'],
            password,
            this.passwordHasher,
            now,
        );
        if (userCode) return [null, userCode] as const;
        // Checked by the unique index on insert: an account may have been created with this email in the meantime
        const createCode = await this.userRepository.create(user);
        if (createCode) return [null, createCode] as const;

        // Used once: the account now exists
        await this.registrationRepository.delete(registration);

        const sessionToken = this.tokenGenerator.generate(Session.TOKEN_LENGTH);
        const session = Session.create(
            this.idGenerator.generate() as Session['id'],
            user.id,
            sessionToken,
            this.tokenHasher,
            userAgent,
            // Remembered without asking: an account is almost always created from one's own device, which can still log
            // out, or be logged out from the devices list
            true,
            now,
        );
        await this.sessionRepository.create(session);

        return [Object.assign(session, { token: sessionToken, user }), null] as const;
    };
}
