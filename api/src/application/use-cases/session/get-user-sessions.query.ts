import type { User } from '../../../domain/entities/user.js';
import type { SessionRepository } from '../../../domain/repositories/session.repository.js';

export class GetUserSessionsQuery {
    constructor(private sessionRepository: SessionRepository) {}

    execute = async (userId: User['id']) => {
        const now = new Date();

        const sessions = await this.sessionRepository.findManyByUserId(userId);

        // Still stored until removed, but no device is signed in with them anymore
        return sessions.filter((session) => !session.isExpired(now));
    };
}
