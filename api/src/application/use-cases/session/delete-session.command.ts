import type { User } from '../../../domain/entities/user.js';
import type { Session } from '../../../domain/entities/session.js';
import type { SessionRepository } from '../../../domain/repositories/session.repository.js';

// Signs out one device of the account, this one included: nothing tells it apart here
export class DeleteSessionCommand {
    constructor(private sessionRepository: SessionRepository) {}

    execute = async (id: Session['id'], userId: User['id']) => {
        const session = await this.sessionRepository.findById(id);
        if (!session) return [null, 'SESSION_NOT_FOUND'] as const;
        if (session.userId !== userId) return [null, 'SESSION_NOT_OWNED'] as const;

        await this.sessionRepository.delete(session);

        return [session, null] as const;
    };
}
