import type { Session } from '../../domain/entities/session.js';
import type { SessionSchema } from '../schemas/resources/session.schema.js';

export const SessionPresenter = {
    // Everything but the token's hash
    toSchema: (session: Session): SessionSchema => ({
        id: session.id,
        userId: session.userId,
        userAgent: session.userAgent,
        persistent: session.persistent,
        expiresAt: session.expiresAt.toISOString(),
        createdAt: session.createdAt.toISOString(),
        updatedAt: session.updatedAt.toISOString(),
    }),
};
