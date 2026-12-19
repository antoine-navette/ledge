import type { components } from '../../types.gen.ts';
import type { PasswordReset } from '../entities/PasswordReset.ts';

export const PasswordResetMapper = {
    toEntity: (schema: components['schemas']['PasswordReset']): PasswordReset => ({
        id: schema.id,
        email: schema.email,
        expiresAt: new Date(schema.expiresAt),
        createdAt: new Date(schema.createdAt),
    }),
};
