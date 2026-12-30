import type { components } from '../../types.gen.ts';
import type { EmailChange } from '../entities/EmailChange.ts';

export const EmailChangeMapper = {
    toEntity: (schema: components['schemas']['EmailChange']): EmailChange => ({
        id: schema.id,
        userId: schema.userId,
        email: schema.email,
        expiresAt: new Date(schema.expiresAt),
        createdAt: new Date(schema.createdAt),
    }),
};
