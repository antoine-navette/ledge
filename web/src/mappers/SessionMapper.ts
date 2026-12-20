import type { components } from '../../types.gen.ts';
import type { Session } from '../entities/Session.ts';

export const SessionMapper = {
    toEntity: (schema: components['schemas']['Session']): Session => ({
        id: schema.id,
        userId: schema.userId,
        userAgent: schema.userAgent,
        expiresAt: new Date(schema.expiresAt),
        createdAt: new Date(schema.createdAt),
        updatedAt: new Date(schema.updatedAt),
    }),
};
