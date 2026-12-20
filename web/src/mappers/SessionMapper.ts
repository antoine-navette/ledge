import type { paths } from '../../types.gen.ts';
import type { Session } from '../entities/Session.ts';

// Session isn't a schema of its own yet: only found with its user, in the current session
type SessionSchema = paths['/sessions/current']['get']['responses'][200]['content']['application/json'];

export const SessionMapper = {
    toEntity: (schema: SessionSchema): Session => ({
        id: schema.id,
        userId: schema.userId,
        userAgent: schema.userAgent,
        expiresAt: new Date(schema.expiresAt),
        createdAt: new Date(schema.createdAt),
        updatedAt: new Date(schema.updatedAt),
    }),
};
