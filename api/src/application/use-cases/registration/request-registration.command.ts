import type { Email } from '../../../domain/value-objects/email.js';
import { Registration } from '../../../domain/entities/registration.js';
import type { RegistrationRepository } from '../../../domain/repositories/registration.repository.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';
import type { EmailSender } from '../../../domain/ports/email-sender.js';
import type { IdGenerator } from '../../../domain/ports/id-generator.js';
import type { TokenGenerator } from '../../../domain/ports/token-generator.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';

// Answers the same whether the email already has an account or not, so that the form never tells which emails are
// used: the request is stored and an email is sent either way, only its content differs
export class RequestRegistrationCommand {
    constructor(
        private registrationRepository: RegistrationRepository,
        private userRepository: UserRepository,
        private emailSender: EmailSender,
        private idGenerator: IdGenerator,
        private tokenGenerator: TokenGenerator,
        private tokenHasher: TokenHasher,
    ) {}

    execute = async (email: Email, locale: Registration['locale']) => {
        const now = new Date();

        const [previous, user] = await Promise.all([
            this.registrationRepository.findByEmail(email),
            this.userRepository.findByEmail(email),
        ]);

        // Generated even when the email has an account, where it is never sent: the request is the same, so is its
        // cooldown
        const token = this.tokenGenerator.generate(Registration.TOKEN_LENGTH);

        const [registration, code] = Registration.create(
            this.idGenerator.generate() as Registration['id'],
            email,
            locale,
            token,
            this.tokenHasher,
            previous,
            now,
        );
        if (code) return code;

        if (previous) await this.registrationRepository.delete(previous);
        const createCode = await this.registrationRepository.create(registration);
        // The previous request was just deleted: only one made at the same time can hold its place, so this one came
        // too soon. A table rather than a plain return, so that a new code from the repository fails to compile here
        // instead of passing for a cooldown
        if (createCode) return ({ REGISTRATION_ALREADY_EXISTS: 'REGISTRATION_COOLDOWN_ACTIVE' } as const)[createCode];

        if (user) {
            await this.emailSender.sendAccountAlreadyExists(user);
        } else {
            await this.emailSender.sendRegistration(Object.assign(registration, { token }));
        }

        return null;
    };
}
