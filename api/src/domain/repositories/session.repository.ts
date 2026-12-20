import type { Session } from '../entities/session.js';

export interface SessionRepository {
    create: (session: Session) => Promise<void>;
    findById: (id: Session['id']) => Promise<Session | null>;
    findByTokenHash: (tokenHash: Session['tokenHash']) => Promise<Session | null>;
    findManyByUserId: (userId: Session['userId']) => Promise<Session[]>;
    save: (session: Session) => Promise<void>;
    delete: (session: Session) => Promise<void>;
    deleteMany: (sessions: Session[]) => Promise<void>;
}
