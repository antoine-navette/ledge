import type { SessionRepository } from '../../../domain/repositories/session.repository.js';
import type { UserRepository } from '../../../domain/repositories/user.repository.js';
import type { TokenHasher } from '../../../domain/ports/token-hasher.js';

export class AuthenticateCommand {
    constructor(
        private sessionRepository: SessionRepository,
        private userRepository: UserRepository,
        private tokenHasher: TokenHasher,
    ) {}

    execute = async (token: string) => {
        const now = new Date();

        const session = await this.sessionRepository.findByTokenHash(this.tokenHasher.hash(token));
        if (!session) return [null, 'SESSION_NOT_FOUND'] as const;

        const user = await this.userRepository.findById(session.userId);
        if (!user) return [null, 'USER_NOT_FOUND'] as const;

        const [extended, code] = session.extend(now);
        if (code) return [null, code] as const;
        // The same session when extended less than 5 minutes ago: nothing to save
        if (extended !== session) await this.sessionRepository.save(extended);

        // The token itself isn't stored, but the cookie is renewed with it
        return [Object.assign(extended, { token, user }), null] as const;
    };
}
