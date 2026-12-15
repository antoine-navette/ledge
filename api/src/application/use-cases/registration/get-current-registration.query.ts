import type { RegistrationRepository } from '../../../domain/repositories/registration.repository.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';

// The registration a link leads to, so that its page can show the email, or tell right away that the link can't be
// used anymore, before a password is typed for nothing
export class GetCurrentRegistrationQuery {
    constructor(
        private registrationRepository: RegistrationRepository,
        private tokenHasher: TokenHasher,
    ) {}

    execute = async (token: string) => {
        const now = new Date();

        const registration = await this.registrationRepository.findByTokenHash(this.tokenHasher.hash(token));
        if (!registration) return [null, 'REGISTRATION_NOT_FOUND'] as const;
        // Tested here rather than through complete(), which also creates the user: the two checks may diverge
        if (registration.expiresAt < now) return [null, 'REGISTRATION_EXPIRED'] as const;

        return [registration, null] as const;
    };
}
