import type { components } from '../../types.gen.ts';
import type { Registration } from '../entities/Registration.ts';

export const RegistrationMapper = {
    toEntity: (schema: components['schemas']['Registration']): Registration => ({
        id: schema.id,
        email: schema.email,
        locale: schema.locale,
        expiresAt: new Date(schema.expiresAt),
        createdAt: new Date(schema.createdAt),
    }),
};
