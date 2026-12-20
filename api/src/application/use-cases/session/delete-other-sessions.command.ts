import type { Session } from '../../../domain/entities/session.js';
import type { SessionRepository } from '../../../domain/repositories/session.repository.js';

// Signs out every other device of the account, keeping this one signed in
export class DeleteOtherSessionsCommand {
    constructor(private sessionRepository: SessionRepository) {}

    execute = async (current: Session) => {
        const sessions = await this.sessionRepository.findManyByUserId(current.userId);
        const others = sessions.filter((session) => session.id !== current.id);
        await this.sessionRepository.deleteMany(others);

        return others;
    };
}
