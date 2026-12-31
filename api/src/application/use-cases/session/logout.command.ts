import type { SessionRepository } from '../../../domain/repositories/session.repository.js';
import type { Session } from '../../../domain/entities/session.js';

export class LogoutCommand {
    constructor(private sessionRepository: SessionRepository) {}

    execute = async (session: Session) => {
        await this.sessionRepository.delete(session);

        return session;
    };
}
